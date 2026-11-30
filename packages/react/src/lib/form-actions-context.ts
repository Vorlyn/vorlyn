import { createContext, useContext } from "react";

interface FormActionContextValue {
  formId: string;
  setSubmitting: (submitting: boolean) => void;
}

export const FormActionsContext = createContext<
  FormActionContextValue | undefined
>(undefined);
export const useFormActions = () => useContext(FormActionsContext);
