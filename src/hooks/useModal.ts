import { useState, useCallback } from "react";

// ---- Overloads ----
export function useModal(initialState?: boolean): { isOpen: boolean; openModal: (id?: string) => void; closeModal: (id?: string) => void; toggleModal: (id?: string) => void };
export function useModal(modalId: string, initialState?: boolean): { isOpen: (id?: string) => boolean; openModal: (id?: string) => void; closeModal: (id?: string) => void; toggleModal: (id?: string) => void };

// ---- Implementation ----
export function useModal(modalIdOrInitial?: string | boolean, initialState: boolean = false) {
  const isMulti = typeof modalIdOrInitial === "string";
  const modalId = isMulti ? (modalIdOrInitial as string) : undefined;

  // Single-modal state
  const [singleOpen, setSingleOpen] = useState<boolean>(
    typeof modalIdOrInitial === "boolean" ? modalIdOrInitial : initialState
  );

  // Multi-modal state
  const [multiOpen, setMultiOpen] = useState<Record<string, boolean>>({});

  // ----- isOpen -----
  const isOpen = isMulti
    ? ((id?: string) => {
        const key = id || modalId!;
        return Boolean(multiOpen[key]);
      })
    : singleOpen;

  // ----- open -----
  const openModal = useCallback(
    (id?: string) => {
      if (!isMulti) return setSingleOpen(true);
      const key = id || modalId!;
      setMultiOpen((s) => ({ ...s, [key]: true }));
    },
    [isMulti, modalId]
  );

  // ----- close -----
  const closeModal = useCallback(
    (id?: string) => {
      if (!isMulti) return setSingleOpen(false);
      const key = id || modalId!;
      setMultiOpen((s) => ({ ...s, [key]: false }));
    },
    [isMulti, modalId]
  );

  // ----- toggle -----
  const toggleModal = useCallback(
    (id?: string) => {
      if (!isMulti) return setSingleOpen((prev) => !prev);
      const key = id || modalId!;
      setMultiOpen((s) => ({ ...s, [key]: !s[key] }));
    },
    [isMulti, modalId]
  );

  // ---- Different return shapes ----
  return isMulti
    ? { isOpen: isOpen as (id?: string) => boolean, openModal, closeModal, toggleModal }
    : { isOpen: isOpen as boolean, openModal, closeModal, toggleModal };
}
