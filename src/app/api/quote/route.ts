import { quoteSchema } from "@/lib/schemas";
import { handleSubmission } from "@/lib/handle-submission";

export async function POST(request: Request) {
  return handleSubmission(request, quoteSchema, "quote_requests", (d) => ({
    full_name: d.fullName,
    phone: d.phone,
    email: d.email,
    product_type: d.productType,
    project_type: d.projectType,
    location: d.location,
    requirements: d.requirements || null,
  }));
}
