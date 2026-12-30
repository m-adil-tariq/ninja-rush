"use client";
// Admin panel: search users, change roles, ban, unban and delete.
import { useState } from "react";
import Button from "./Button";
import Card from "./Card";
import ConfirmDialog from "./ConfirmDialog";
import ErrorMessage from "./ErrorMessage";
import Spinner from "./Spinner";
import Toast from "./Toast";
import useApiList from "./useApiList";
import { FIELD } from "./fieldStyle";

export default function UserManager({ selfId }) {
  const [q, setQ] = useState("");
  const list = useApiList(`/api/admin/users?q=${encodeURIComponent(q)}`);
  const [doomed, setDoomed] = useState(null);
  const change = (user, data, text) => list.send(`/api/admin/users/${user.id}`, "PATCH", data, text);

  function remove() {
    const user = doomed;
    setDoomed(null);
    if (user) list.send(`/api/admin/users/${user.id}`, "DELETE", null, "User deleted.");
  }

  return (
    <Card>
      <h2 className="font-display text-2xl">Users</h2>
      <label className="my-3 block font-bold">Search by name or email<input type="search" value={q} maxLength={40} onChange={(e) => setQ(e.target.value)} className={FIELD} /></label>
      {list.loading ? <Spinner label="Loading users..." />
        : list.error ? <ErrorMessage message={list.error} onRetry={list.retry} />
        : list.rows.length === 0 ? <p>No users found.</p>
        : (
          <ul>
            {list.rows.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-3 border-t-2 border-white/40 py-3">
                <div className="mr-auto min-w-0 break-all">
                  <strong>{u.username}</strong>{u.id === selfId && " (you)"}{u.banned && " (banned)"}
                  <p className="text-sm">{u.email}</p>
                </div>
                {u.id !== selfId && (
                  <>
                    <select aria-label={`Role of ${u.username}`} value={u.role} disabled={list.busy} onChange={(e) => change(u, { role: e.target.value }, "Role changed.")} className={`${FIELD} !w-auto`}>
                      <option value="user">User</option><option value="worker">Worker</option><option value="admin">Admin</option>
                    </select>
                    <Button variant="aqua" disabled={list.busy} onClick={() => change(u, { banned: !u.banned }, u.banned ? "User unbanned." : "User banned.")}>{u.banned ? "Unban" : "Ban"}</Button>
                    <Button variant="purple" disabled={list.busy} onClick={() => setDoomed(u)}>Delete</Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      <ConfirmDialog open={doomed !== null} message={`Delete ${doomed?.username} and all their scores?`} onConfirm={remove} onCancel={() => setDoomed(null)} />
      <Toast toast={list.toast} onClose={() => list.setToast(null)} />
    </Card>
  );
}
