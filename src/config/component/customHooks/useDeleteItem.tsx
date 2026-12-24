// hooks/useDeleteItem.ts
import axios from "axios";
import { useToast } from "@chakra-ui/react";

export const useDeleteItem = () => {
  const toast = useToast();

  const deleteItem = async ({
    url,
    rowId,
    formType,
    refetch,
  }: {
    url: string;
    rowId: string | number;
    formType: string;
    refetch?: () => void;
  }) => {
    try {
      await axios.post(url.replace(/deleterow\/?$/, "delrequest/"), {
        formType,
        rowId,
        // The FX delete service still reads this legacy body field in addition
        // to the Authorization header configured by AuthStore.
        userToken: "abcxyz",
      });

      toast({
        title: "Delete request submitted",
        status: "success",
        duration: 2000,
        isClosable: true,
      });

      if (refetch) refetch();
    } catch (err) {
      console.error("Delete error:", err);
      toast({
        title: "Failed to delete",
        status: "error",
        duration: 2000,
        isClosable: true,
      });
    }
  };

  return { deleteItem };
};
