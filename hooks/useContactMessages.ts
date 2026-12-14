import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";

export type ContactMessageStatus = "new" | "read" | "replied";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  created_at: string;
  updated_at: string;
}

const supabase = createClient();
const CONTACT_MESSAGES_QUERY_KEY = ["contact_messages"];

export function useSubmitContactMessage() {
  return useMutation({
    mutationFn: async (
      message: Pick<ContactMessage, "name" | "email" | "subject" | "message">,
    ) => {
      const { error } = await supabase.from("contact_messages").insert(message);
      if (error) throw error;
    },
  });
}

export function useContactMessages() {
  return useQuery({
    queryKey: CONTACT_MESSAGES_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);

      if (error) throw error;
      return data as ContactMessage[];
    },
  });
}

export function useUpdateContactMessageStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: ContactMessageStatus;
    }) => {
      const { error } = await supabase
        .from("contact_messages")
        .update({ status })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CONTACT_MESSAGES_QUERY_KEY });
      toast.success("Message status updated");
    },
    onError: (error: Error) => {
      toast.error(`Failed to update message: ${error.message}`);
    },
  });
}
