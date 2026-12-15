import { useState } from "react";
import { IntegrationBrand } from "../../shared";
import { providerMetrics, providers, seed } from "./model";
import { useProfile } from "./profile";
import { Action, Btn, Dialog, Form, Heading, Toggle } from "./ui";
const settingsTabs = [
  "Account & Security",
  "Locations & Saved Places",
  "Integrations",
  "Notifications & Daily Briefing Email",
  "Appearance & Navigation",
  "Invite Friends",
];
export default function Settings({
  initial,
  close,
}: {
  initial: string;
  close: () => void;
}) {
  const { p, mode, edit, reset, notice } = useProfile(),
    [tab, setTab] = useState(initial),
    [confirm, setConfirm] = useState(false),
    [provider, setProvider] = useState(""),
    [invite, setInvite] = useState(""),
    [password, setPassword] = useState(false);
  return (
    <Dialog side title="Settings" close={close}>
      <label className="p-field">
        Settings section
        <select value={tab} onChange={(e) => setTab(e.target.value)}>
          {settingsTabs.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <Heading title={tab} />
      {tab === settingsTabs[0] && (
        <>
          <Form
            fields={[
              { name: "name", label: "Display name", value: p.identity.name },
              {
                name: "email",
                label: "Demo email address",
                type: "email",
                value: p.identity.email,
              },
              {
                name: "role",
                label: "Workspace role",
                options: ["Personal member", "Practitioner workspace preview"],
                value: p.role,
              },
            ]}
            submit={async (v) => {
              await edit((d) => {
                d.identity.name = v.name;
                d.identity.email = v.email;
                d.role = v.role;
              });
              notice("Account details saved.");
            }}
          />
          <Btn onClick={() => setPassword(!password)}>Account security</Btn>
          {password && (
            <p className="p-note">
              This local demo has no sign-in or password. Your official
              LifeAtlas account manages its own credentials.
            </p>
          )}
          <Btn onClick={() => setConfirm(true)}>Reset demo profile</Btn>
          {confirm && (
            <div className="p-note">
              <strong>Erase changes to the {mode} profile?</strong>
              <p>
                This removes local uploads, logs and settings and restores this
                profile to its starting state.
              </p>
              <Btn onClick={() => setConfirm(false)}>Cancel</Btn>{" "}
              <Btn
                primary
                onClick={async () => {
                  await reset();
                  setConfirm(false);
                  notice("Demo profile reset.");
                }}
              >
                Erase demo changes
              </Btn>
            </div>
          )}
        </>
      )}
      {tab === settingsTabs[1] && (
        <Form
          fields={[
            {
              name: "defaultPlace",
              label: "Default location",
              value: p.identity.defaultPlace,
            },
            ...["Home", "Work", "Gym"].map((name) => ({
              name,
              label: name,
              value: p.places[name],
            })),
          ]}
          submit={async (v) => {
            await edit((d) => {
              d.identity.defaultPlace = v.defaultPlace;
              for (const k of ["Home", "Work", "Gym"]) d.places[k] = v[k];
            });
            notice("Saved places updated.");
          }}
        />
      )}
      {tab === settingsTabs[2] && (
        <>
          <p>
            Connect a sample feed to explore wearable data. This preview uses
            simulated connections.
          </p>
          {providers.map((name, i) => (
            <div key={name} className="p-device">
              <IntegrationBrand index={i} compact />
              <div className="grow">
                <strong>{name}</strong>
                <small>{providerMetrics[i]}</small>
                <small>
                  {p.devices[name]
                    ? "Sample sync · " +
                      new Date(p.devices[name]).toLocaleString()
                    : "Disconnected"}
                </small>
              </div>
              <Btn onClick={() => setProvider(name)}>
                {p.devices[name] ? "Manage" : "Connect"}
              </Btn>
            </div>
          ))}
          <div className="p-note">
            <strong>Roadmap & waitlist</strong>
            <p>Aniva Health · LifeTrack regional lab integrations.</p>
          </div>
        </>
      )}
      {tab === settingsTabs[3] && (
        <>
          <p>Save alert preferences for this demo profile.</p>
          {Object.entries(p.notifications).map(([label, on]) => (
            <Toggle
              key={label}
              label={label}
              on={on}
              change={() =>
                void edit((d) => {
                  d.notifications[label] = !d.notifications[label];
                })
              }
            />
          ))}
        </>
      )}
      {tab === settingsTabs[4] && (
        <>
          <Toggle
            label="Soft dusk appearance"
            on={p.theme === "Dusk"}
            change={() =>
              void edit((d) => {
                d.theme = d.theme === "Dusk" ? "Daylight" : "Dusk";
              })
            }
          />
          <p>Five hubs appear in the desktop rail and mobile navigation.</p>
          {mode === "fresh" && (
            <Btn
              onClick={() =>
                void edit((d) => {
                  d.checklistHidden = false;
                })
              }
            >
              Show setup checklist
            </Btn>
          )}
        </>
      )}
      {tab === settingsTabs[5] && (
        <>
          <p>
            Prepare a local invitation and copy the pitch link to share
            yourself.
          </p>
          <form
            className="p-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const email = invite.trim();
              await edit((d) => {
                if (!d.invites.includes(email)) d.invites.push(email);
              });
              setInvite("");
              notice("Invitation prepared.");
            }}
          >
            <label className="p-field">
              Recipient email
              <input
                type="email"
                required
                value={invite}
                onChange={(e) => setInvite(e.target.value)}
              />
            </label>
            <Btn type="submit">Prepare invitation</Btn>
          </form>
          {p.invites.map((email) => (
            <div key={email} className="p-row">
              <span className="grow">{email}</span>
              <Action
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      new URL(
                        import.meta.env.BASE_URL + "portal/today",
                        location.origin,
                      ).href,
                    );
                    notice("Portal link copied.");
                  } catch {
                    notice("Copy the portal address from your browser.");
                  }
                }}
              >
                Copy link
              </Action>
            </div>
          ))}
        </>
      )}
      {provider && (
        <Dialog
          title={provider + " sample connection"}
          close={() => setProvider("")}
        >
          <p>
            {p.devices[provider]
              ? "Update the sample sync time or disconnect this feed. Previous observations stay in your record."
              : "Connect the fictional " +
                provider +
                " feed to this browser profile and load illustrative health observations."}
          </p>
          <div className="p-wrap">
            <Btn
              primary
              onClick={async () => {
                await edit((d) => {
                  d.devices[provider] = new Date().toISOString();
                  if (!d.vitals.length) d.vitals = seed("sample").vitals;
                });
                setProvider("");
                notice("Sample feed synced.");
              }}
            >
              {p.devices[provider] ? "Sync sample feed" : "Connect sample feed"}
            </Btn>
            {p.devices[provider] && (
              <Btn
                onClick={async () => {
                  await edit((d) => {
                    delete d.devices[provider];
                  });
                  setProvider("");
                }}
              >
                Disconnect
              </Btn>
            )}
          </div>
        </Dialog>
      )}
    </Dialog>
  );
}
