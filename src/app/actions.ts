"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { kiteledgerSheet } from "@/lib/kiteledger";
import { createWorkspace, saveOffer, setCurrentWorkspace, setStatus, updateMessage, updateNotes } from "@/lib/store";
import type { Offer } from "@/lib/types";

function refresh() {
  revalidatePath("/", "layout");
}

export async function switchWorkspace(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  await setCurrentWorkspace(slug);
  refresh();
  redirect("/desk");
}

export async function saveMessage(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await updateMessage(id, String(formData.get("draftMessage") ?? ""));
  refresh();
  redirect(`/desk/${id}?saved=message`);
}

export async function saveStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await setStatus(id, String(formData.get("status") ?? ""));
  refresh();
  redirect(`/desk/${id}?saved=status`);
}

export async function saveNotes(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await updateNotes(id, String(formData.get("notes") ?? ""));
  refresh();
  redirect(`/desk/${id}?saved=notes`);
}

export async function saveOfferAction(formData: FormData) {
  const offer: Partial<Offer> = {
    company: String(formData.get("company") ?? ""),
    oneLiner: String(formData.get("oneLiner") ?? ""),
    sells: String(formData.get("sells") ?? ""),
    audience: String(formData.get("audience") ?? ""),
    site: String(formData.get("site") ?? ""),
    neverSay: String(formData.get("neverSay") ?? ""),
  };
  await saveOffer({ offer });
  refresh();
}

export async function createWorkspaceAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Give the workspace a name.");
  const company = String(formData.get("company") ?? name).trim();
  const workspace = await createWorkspace({
    name,
    offer: {
      company,
      oneLiner: String(formData.get("oneLiner") ?? `${company} workspace`),
      sells: String(formData.get("sells") ?? ""),
      audience: String(formData.get("audience") ?? "Indian B2B companies hiring for the work this product covers."),
      site: String(formData.get("site") ?? ""),
      neverSay: "Never say the company should not hire.",
    },
    sheet: kiteledgerSheet,
  });
  await setCurrentWorkspace(workspace.slug);
  refresh();
  redirect("/offer");
}
