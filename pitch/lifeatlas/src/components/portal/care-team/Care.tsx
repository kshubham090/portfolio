import { useState } from "react";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { directory, uid } from "../model";
import { useProfile } from "../profile";
import {
  Action,
  Btn,
  Card,
  Dialog,
  Empty,
  Heading,
  Intro,
  Segments,
  Toggle,
} from "../ui";
const permissions = [
  "Daily vitals",
  "Lab & DNA reports",
  "Medications & health passport",
  "Training calendar",
];
export default function Care() {
  const { p, edit } = useProfile(),
    [tab, setTab] = useState("Connected"),
    [search, setSearch] = useState(""),
    [role, setRole] = useState("All"),
    [active, setActive] = useState(""),
    [thread, setThread] = useState(""),
    [message, setMessage] = useState("");
  const contact = directory.find((x) => x.id === active),
    connected = p.team.find((x) => x.id === thread),
    practitioner = directory.find((x) => x.id === thread),
    contacts = p.team.filter((x) =>
      tab === "Connected" ? x.status === "connected" : x.status !== "connected",
    );
  async function connect(id: string) {
    await edit((d) => {
      if (!d.team.some((x) => x.id === id))
        d.team.push({
          id,
          status: "invited",
          grants: [false, false, false, false],
          messages: [],
        });
    });
  }
  function grants(id: string) {
    const item = p.team.find((x) => x.id === id);
    return (
      <div className="p-permissions">
        {permissions.map((s, i) => (
          <Toggle
            key={s}
            label={"Share " + s.toLowerCase()}
            on={!!item?.grants[i]}
            change={() =>
              void edit((d) => {
                const c = d.team.find((x) => x.id === id);
                if (c?.status === "connected") c.grants[i] = !c.grants[i];
              })
            }
          />
        ))}
      </div>
    );
  }
  return (
    <>
      <Intro
        title="Care Team"
        desc="Choose who supports you and which parts of your record each person can see."
      />
      <Card cls="p-outreach">
        <ShieldCheck size={25} />
        <div className="grow">
          <h2>Practitioner outreach</h2>
          <p>
            Allow a one-time connection invitation from a verified specialist.
            New connections start with all sharing off.
          </p>
        </div>
        <Toggle
          label="Open to outreach"
          on={p.outreach}
          change={() =>
            void edit((d) => {
              d.outreach = !d.outreach;
              if (d.outreach && !d.team.some((c) => c.id === "lee"))
                d.team.push({
                  id: "lee",
                  status: "incoming",
                  grants: [false, false, false, false],
                  messages: [],
                });
            })
          }
        />
      </Card>
      <Segments
        label="Care team view"
        items={["Connected", "Invites", "Find"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Find" ? (
        <Card>
          <Heading
            title="Practitioner directory"
            desc="Fictional practitioners for this independent preview."
          />
          <div className="p-filters">
            <input
              aria-label="Search practitioners"
              type="search"
              placeholder="Name, focus or city"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Practitioner specialty"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {["All", ...directory.map((x) => x.role)].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          {directory
            .filter(
              (d) =>
                (role === "All" || d.role === role) &&
                (d.name + d.focus + d.city)
                  .toLowerCase()
                  .includes(search.toLowerCase()),
            )
            .map((d) => (
              <div className="p-row" key={d.id}>
                <Avatar name={d.name} />
                <div className="grow">
                  <strong>{d.name}</strong>
                  <small>
                    {d.role} · {d.city}
                  </small>
                </div>
                <Action onClick={() => setActive(d.id)}>View profile</Action>
              </div>
            ))}
          {!directory.some(
            (d) =>
              (role === "All" || d.role === role) &&
              (d.name + d.focus + d.city)
                .toLowerCase()
                .includes(search.toLowerCase()),
          ) && <Empty>No practitioners match your search.</Empty>}
        </Card>
      ) : (
        <div className="p-care-grid">
          {contacts.map((c) => {
            const d = directory.find((x) => x.id === c.id)!;
            return (
              <Card key={c.id}>
                <div className="p-row">
                  <Avatar name={d.name} />
                  <div className="grow">
                    <h3>{d.name}</h3>
                    <small>
                      {d.role} · {d.city}
                    </small>
                  </div>
                </div>
                {c.status === "connected" ? (
                  <>
                    {grants(c.id)}
                    <Action onClick={() => setThread(c.id)}>
                      <MessageCircle size={15} /> Messages
                    </Action>
                  </>
                ) : (
                  <>
                    <p>
                      {c.status === "incoming"
                        ? "Incoming sample invitation"
                        : "Connection requested · awaiting acceptance"}
                    </p>
                    <div className="p-wrap">
                      {c.status === "incoming" && (
                        <Btn
                          primary
                          onClick={() =>
                            void edit((d) => {
                              const item = d.team.find((x) => x.id === c.id);
                              if (item) item.status = "connected";
                            })
                          }
                        >
                          Accept invitation
                        </Btn>
                      )}
                      <Btn
                        onClick={() =>
                          void edit((d) => {
                            d.team = d.team.filter((x) => x.id !== c.id);
                          })
                        }
                      >
                        {c.status === "incoming"
                          ? "Decline"
                          : "Withdraw request"}
                      </Btn>
                    </div>
                  </>
                )}
              </Card>
            );
          })}
          {!contacts.length && (
            <Card>
              <Empty>
                {tab === "Invites"
                  ? "No pending invitations."
                  : "Your connected practitioners appear here."}{" "}
                <Action onClick={() => setTab("Find")}>
                  Find a practitioner
                </Action>
              </Empty>
            </Card>
          )}
        </div>
      )}
      {contact && (
        <Dialog side title={contact.name} close={() => setActive("")}>
          <Avatar name={contact.name} />
          <h3>{contact.role}</h3>
          <p>
            {contact.credentials} · {contact.city}
          </p>
          <p>{contact.about}</p>
          <strong>Focus areas</strong>
          <p>{contact.focus}</p>
          <Btn
            primary
            disabled={p.team.some((x) => x.id === active)}
            onClick={() => void connect(active)}
          >
            {p.team.some((x) => x.id === active)
              ? "Already in your team or invites"
              : "Request connection"}
          </Btn>
        </Dialog>
      )}
      {connected && practitioner && (
        <Dialog
          side
          title={"Messages · " + practitioner.name}
          close={() => setThread("")}
        >
          <p className="p-note">
            Demo conversation · messages are saved only in this browser.
          </p>
          {connected.messages.map((m) => (
            <div className="p-bubble" key={m.id}>
              {m.text}
              <small>{new Date(m.at).toLocaleString()}</small>
            </div>
          ))}
          <form
            className="p-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!message.trim()) return;
              const text = message.trim();
              await edit((d) => {
                d.team
                  .find((c) => c.id === thread)
                  ?.messages.push({
                    id: uid(),
                    text,
                    at: new Date().toISOString(),
                  });
              });
              setMessage("");
            }}
          >
            <label className="p-field">
              Message
              <textarea
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <Btn primary type="submit">
              Save message
            </Btn>
          </form>
        </Dialog>
      )}
    </>
  );
}
function Avatar({ name }: { name: string }) {
  return (
    <span className="p-avatar" aria-hidden>
      {name
        .replace("Dr. ", "")
        .split(" ")
        .map((t) => t[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}
