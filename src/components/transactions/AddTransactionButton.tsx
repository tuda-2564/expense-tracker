"use client";

import { useState } from "react";
import { TransactionModal } from "@/components/transactions";
import type { TransactionType } from "@/types/database";

interface AddTransactionButtonProps {
  defaultType?: TransactionType;
  onSuccess?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function AddTransactionButton({
  defaultType = "expense",
  onSuccess,
  className = "",
  children,
}: AddTransactionButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuccess = () => {
    onSuccess?.();
    // Optionally refresh the page or trigger a data refetch
    window.location.reload();
  };

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className={`inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 ${className}`}
      >
        {children || (
          <>
            <span>➕</span>
            <span>Thêm giao dịch</span>
          </>
        )}
      </button>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
        defaultType={defaultType}
      />
    </>
  );
}
