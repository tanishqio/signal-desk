"use client";

import { switchWorkspace } from "@/app/actions";

export function WorkspaceSwitcher({
  current,
  workspaces,
}: {
  current: string;
  workspaces: { slug: string; name: string }[];
}) {
  return (
    <form action={switchWorkspace} className="switcher">
      <label htmlFor="workspace-switch">Workspace</label>
      <select
        id="workspace-switch"
        name="slug"
        defaultValue={current}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
      >
        {workspaces.map((item) => (
          <option key={item.slug} value={item.slug}>
            {item.name}
          </option>
        ))}
      </select>
      <button type="submit">Open</button>
    </form>
  );
}
