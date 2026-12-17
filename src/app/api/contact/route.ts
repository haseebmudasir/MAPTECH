import { contactSchema } from "@/lib/schemas";
import { handleSubmission } from "@/lib/handle-submission";

export async function POST(request: Request) {
  return handleSubmission(request, contactSchema, "contact_messages", (d) => ({
    name: d.name,
    email: d.email,
    message: d.message,
  }));
}
