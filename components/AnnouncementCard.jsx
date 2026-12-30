// One announcement. `children` holds the staff buttons on the dashboard.
import Card from "./Card";

export default function AnnouncementCard({ item, children }) {
  return (
    <Card as="article" className="flex flex-col gap-2 break-words">
      <h3 className="font-display text-xl">
        <span aria-hidden="true">{item.emoji} </span>{item.title}{item.pinned && <span className="ml-2 text-sm">📌 Pinned</span>}
      </h3>
      <p>{item.body}</p>
      {children && <div className="flex gap-3">{children}</div>}
    </Card>
  );
}
