import { currentStaff } from '@/lib/supabase/server';
import { updateStaff, inviteStaff, cancelInvite } from './actions';

type Row = { id: string; name: string; email: string | null; role: string; active: boolean; created_at: string };

export default async function StaffPage() {
  const { sb, staff } = await currentStaff();
  const [{ data }, { data: inv }] = await Promise.all([
    sb.from('staff').select('id, name, email, role, active, created_at').order('created_at'),
    sb.from('staff_invites').select('email, role, name, created_at').is('used_at', null).order('created_at', { ascending: false }),
  ]);
  const rows = (data ?? []) as Row[]; const owner = staff?.role === 'owner';
  const invites = (inv ?? []) as { email: string; role: string; name: string | null; created_at: string }[];
  return (<>
    <header className="top"><h1>Staff &amp; roles</h1></header>
    <div className="content">
      {owner && <div className="card" style={{ marginBottom: 16 }}><h3>Add a staff member</h3>
        <form action={inviteStaff} className="row wrap" style={{ alignItems: 'flex-end' }}>
          <label className="f">Email<input className="i" name="email" type="email" required placeholder="name@gmail.com" style={{ minWidth: 220 }} /></label>
          <label className="f">Name<input className="i" name="name" placeholder="optional" /></label>
          <label className="f">Role<select className="i" name="role" defaultValue="counter">{['manager', 'counter', 'agent', 'accountant', 'viewer'].map(x => <option key={x}>{x}</option>)}</select></label>
          <button className="btn primary">Add</button>
        </form>
        <p className="small muted" style={{ marginBottom: 0 }}>They sign in with this email (Google or email code on the sign-in page, or a password you set for them in Supabase › Authentication › Users › Add user). Anyone who signs in without being added here becomes a <b>customer</b>, never staff.</p>
        {invites.length > 0 && <><h3 style={{ marginTop: 14 }}>Waiting for first sign-in</h3>
          <table className="t"><tbody>{invites.map(i => <tr key={i.email}><td>{i.email}</td><td>{i.name}</td><td>{i.role}</td>
            <td className="right"><form action={cancelInvite}><input type="hidden" name="email" value={i.email} /><button className="btn sm">Cancel</button></form></td></tr>)}</tbody></table></>}
      </div>}
      <div className="tableWrap"><table className="t"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th></th></tr></thead><tbody>
        {rows.map(r => (
          <tr key={r.id}>{owner ? (<>
            <td colSpan={5} style={{ padding: 0 }}><form action={updateStaff} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.4fr 1fr .6fr auto', gap: 10, alignItems: 'center', padding: '8px 12px' }}>
              <input type="hidden" name="id" value={r.id} />
              <input className="i" name="name" defaultValue={r.name} />
              <span className="small muted">{r.email}</span>
              <select className="i" name="role" defaultValue={r.role} disabled={r.id === staff?.id}>{['owner', 'manager', 'counter', 'agent', 'accountant', 'viewer'].map(x => <option key={x}>{x}</option>)}</select>
              {r.id === staff?.id && <input type="hidden" name="role" value={r.role} />}
              <label className="small"><input type="checkbox" name="active" defaultChecked={r.active} disabled={r.id === staff?.id} /> on</label>
              {r.id === staff?.id && <input type="hidden" name="active" value="on" />}
              <button className="btn sm">Save</button>
            </form></td></>) : (<>
            <td><b>{r.name}</b></td><td className="small">{r.email}</td><td>{r.role}</td><td>{r.active ? <span className="badge ok">on</span> : <span className="badge off">off</span>}</td><td></td></>)}
          </tr>))}
      </tbody></table></div>
      {!owner && <p className="small muted">Only the owner can change roles.</p>}
    </div>
  </>);
}
