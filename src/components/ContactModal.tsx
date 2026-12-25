import { lazy, Suspense, useEffect, useState } from "react";
import { useContactModal } from "@/context/ContactModalContext";

const ContactDialog = lazy(() => import("@/components/ContactDialog"));

/** Downloads the enquiry pop-up the first time a visitor opens it. */
export const ContactModal = () => {
  const { isOpen, closeContactModal } = useContactModal();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (isOpen) setOpened(true);
  }, [isOpen]);

  if (!opened) return null;
  return (
    <Suspense fallback={null}>
      <ContactDialog open={isOpen} onClose={closeContactModal} />
    </Suspense>
  );
};
