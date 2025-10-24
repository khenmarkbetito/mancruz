import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { sendStatusUpdateEmail } from "@/lib/email"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient()
    const { data: incident, error } = await supabase.from("incidents").select("*").eq("id", params.id).single()

    if (error || !incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 })
    }

    return NextResponse.json({ incident })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient()
    const data = await request.json()

    // Get the current incident to check if status changed
    const { data: currentIncident } = await supabase.from("incidents").select("*").eq("id", params.id).single()

    const statusLower = data.status?.toLowerCase()

    // Update incident
    const { data: incident, error } = await supabase
      .from("incidents")
      .update({
        status: statusLower,
        assigned_to: data.assigned_to,
        action_taken: data.action_taken,
        resolved_at: statusLower === "resolved" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: "Failed to update incident" }, { status: 500 })
    }

    if (currentIncident && currentIncident.status !== statusLower && incident?.reporter_email) {
      try {
        await sendStatusUpdateEmail(
          incident.reporter_email,
          incident.reference_number,
          "incident",
          incident.reporter_name,
          statusLower,
          data.action_taken,
        )
        console.log("[v0] Status update email sent for incident", params.id)
      } catch (emailError) {
        console.error("[v0] Failed to send status update email:", emailError)
        // Don't fail the request if email fails
      }
    }

    // Log activity
    await supabase.from("activity_logs").insert([
      {
        entity_type: "incident",
        entity_id: params.id,
        action: "updated",
        details: `Status changed to ${data.status}`,
        performed_by: data.performed_by,
      },
    ])

    return NextResponse.json({ incident })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
