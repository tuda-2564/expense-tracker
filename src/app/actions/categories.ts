"use server";

import { createClient } from "@/utils/supabase/server";
import type { Category, TransactionType } from "@/types/database";

// ============================================
// TYPES
// ============================================

export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

// ============================================
// ENSURE USER PROFILE EXISTS
// ============================================

export async function ensureUserProfile(): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Not authenticated" };
    }

    // Check if user profile exists
    const { data: existingUser, error: checkError } = await supabase
      .from("users")
      .select("id")
      .eq("id", user.id)
      .single();

    console.log("Existing user check:", existingUser, checkError);

    if (checkError && checkError.code !== "PGRST116") {
      return {
        success: false,
        error: `Error checking user: ${checkError.message}`,
      };
    }

    // If user doesn't exist, create it
    if (!existingUser) {
      console.log("Creating user profile for:", user.id);

      const { data: newUser, error: insertError } = await supabase
        .from("users")
        .insert({
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        return {
          success: false,
          error: `Error creating user profile: ${insertError.message}`,
        };
      }

      console.log("User profile created:", newUser);
      return { success: true, data: newUser };
    }

    return { success: true, data: existingUser };
  } catch (error) {
    console.error("Ensure user profile error:", error);
    return { success: false, error: "Failed to ensure user profile" };
  }
}
// eslint-disable-next-line
export async function testConnection(): Promise<ActionResult<any>> {
  try {
    const supabase = await createClient();

    console.log("Testing Supabase connection...");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    console.log("Auth user:", user);
    console.log("Auth error:", authError);

    if (authError || !user) {
      return {
        success: false,
        error: `Authentication failed: ${authError?.message || "No user"}`,
      };
    }

    // Ensure user profile exists
    const profileResult = await ensureUserProfile();
    if (!profileResult.success) {
      return {
        success: false,
        error: `User profile error: ${profileResult.error}`,
      };
    }

    // Test simple query to categories table
    const { data: testData, error: testError } = await supabase
      .from("categories")
      .select("count")
      .limit(1);

    console.log("Test query data:", testData);
    console.log("Test query error:", testError);

    if (testError) {
      return {
        success: false,
        error: `Database test failed: ${testError.message}`,
      };
    }

    return {
      success: true,
      data: {
        user: { id: user.id, email: user.email },
        testResult: testData,
      },
    };
  } catch (error) {
    console.error("Test connection error:", error);
    return { success: false, error: "Connection test failed" };
  }
}

// ============================================
// GET CATEGORIES
// ============================================

export async function getCategories(
  type?: TransactionType,
): Promise<ActionResult<Category[]>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    let query = supabase
      .from("categories")
      .select("*")
      .eq("user_id", user.id)
      .order("name", { ascending: true });

    if (type) {
      query = query.eq("type", type);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Get categories error:", error);
      return { success: false, error: "Failed to fetch categories" };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Get categories error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// CREATE CATEGORY
// ============================================

export interface CreateCategoryInput {
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<ActionResult<Category>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error("Auth error:", authError);
      return { success: false, error: "Unauthorized" };
    }

    console.log("Creating category with input:", input);
    console.log("User ID:", user.id);

    // Ensure user profile exists first
    const profileResult = await ensureUserProfile();
    if (!profileResult.success) {
      console.error("Failed to ensure user profile:", profileResult.error);
      return {
        success: false,
        error: `User profile error: ${profileResult.error}`,
      };
    }

    // Prepare insert data
    const insertData = {
      user_id: user.id,
      name: input.name.trim(),
      type: input.type,
      icon: input.icon || null,
      color: input.color || null,
      is_default: false,
    };

    console.log("Insert data:", insertData);

    const { data, error } = await supabase
      .from("categories")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);
      console.error("Error details:", error.details);

      if (error.code === "23505") {
        return { success: false, error: "Category name already exists" };
      }
      if (error.code === "42501") {
        return {
          success: false,
          error: "Permission denied - check RLS policies",
        };
      }
      return { success: false, error: `Database error: ${error.message}` };
    }

    console.log("Category created successfully:", data);
    return { success: true, data };
  } catch (error) {
    console.error("Unexpected error in createCategory:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

// ============================================
// DELETE CATEGORY
// ============================================

export async function deleteCategory(
  categoryId: string,
): Promise<ActionResult> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized" };
    }

    // Check if category has transactions
    const { count } = await supabase
      .from("transactions")
      .select("*", { count: "exact", head: true })
      .eq("category_id", categoryId);

    if (count && count > 0) {
      return {
        success: false,
        error: "Cannot delete category with existing transactions",
      };
    }

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Delete category error:", error);
      return { success: false, error: "Failed to delete category" };
    }

    return { success: true };
  } catch (error) {
    console.error("Delete category error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
