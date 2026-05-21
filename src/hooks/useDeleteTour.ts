import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { deleteTour } from "@/lib/tours.functions";
import { useNotifications } from "@/hooks/useNotifications";
import { toast } from "sonner";

export function useDeleteTour() {
  const queryClient = useQueryClient();
  const doDelete = useServerFn(deleteTour);
  const { addNotification } = useNotifications();

  return useMutation({
    mutationFn: async (input: { id: string; title: string; city: string }) => {
      await doDelete({ data: { id: input.id } });
      return input;
    },
    onSuccess: (input) => {
      queryClient.invalidateQueries({ queryKey: ["tours"] });
      addNotification({
        kind: "tour_deleted",
        title: "Tur slettet",
        body: `${input.title} (${input.city}) ble fjernet fra arkivet.`,
      });
      toast.success("Turen ble slettet");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Kunne ikke slette turen");
    },
  });
}
