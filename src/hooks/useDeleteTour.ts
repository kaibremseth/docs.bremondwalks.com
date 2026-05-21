import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { deleteTour } from "@/lib/tours.functions";
import { toast } from "sonner";

export function useDeleteTour() {
  const queryClient = useQueryClient();
  const doDelete = useServerFn(deleteTour);

  return useMutation({
    mutationFn: async (id: string) => {
      return await doDelete({ data: { id } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tours"] });
      toast.success("Turen ble slettet");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Kunne ikke slette turen");
    },
  });
}
