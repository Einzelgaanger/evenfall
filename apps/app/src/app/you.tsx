// You. Settings that aren't lock, account or Claude: those wait for later milestones.
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ACCOUNT, LOOK, SUPPORT, type Mark, type Settings, type Thing } from '@app/core';
import { changePassword, loadSession, makeLookLink, readLooks, saveSession, type Session } from '@/store/account';
import { Page } from '@/ui/Page';
import { Button, Chip, Chips, Field, Section, T } from '@/ui/bits';
import { usePad } from '@/ui/layout';
import { leave } from '@/ui/leave';
import { asMarkdown, handOver } from '@/ui/take';
import { clock, WEEKDAYS } from '@/ui/words';
import { newId, useStore } from '@/store/store';
import { siteUrl } from '@/site';
import { Platform, Share } from 'react-native';

const half = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
export default function You() {
  const { me, book, put, demo, startOver } = useStore();
  const [mark, setMark] = useState(''), [thing, setThing] = useState(''), [person, setPerson] = useState(''), [gone, setGone] = useState(false), [word, setWord] = useState('');
  const [session, setSession] = useState<Session | null>(null), [link, setLink] = useState(''), [looks, setLooks] = useState<{ id: string; text: string; at: string }[]>([]), [lookNote, setLookNote] = useState('');
  const [nextPass, setNextPass] = useState(''), [passNote, setPassNote] = useState(''), pad = usePad();
  useEffect(() => { void loadSession().then(setSession); }, []);
  useEffect(() => {
    if (!session) return;
    void readLooks(session).then((r) => { if (r.ok) setLooks((r.data as { looks?: { id: string; text: string; at: string }[] }).looks ?? []); });
  }, [session]);
  const shareLook = async () => {
    if (!session) return router.push('/sign-in');
    const r = await makeLookLink(session);
    const token = (r.data as { token?: string }).token;
    if (!r.ok || !token) return setLookNote(r.data.error === 'not_ready' ? ACCOUNT.missing : ACCOUNT.tryAgain);
    const url = `${siteUrl()}/r/${token}`;
    setLink(url);
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) { await navigator.clipboard.writeText(url); setLookNote(LOOK.copied); }
    else await Share.share({ message: url });
  };
  const save = (x: Partial<typeof me>) => put([['settings', { ...me, ...x }]]);
  return (
    <Page look="day">
      <View style={{ paddingHorizontal: pad, paddingTop: 12 }}>
        <Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, justifyContent: 'center' }}><T soft>Back</T></Pressable>
        <T kind="title">{me.name || 'You'}</T>
        <T soft style={{ marginTop: 8 }}>What the app knows to ask about, and when.</T>
      </View>
      <Section title={ACCOUNT.account}>
        {session ? <><T>{ACCOUNT.signedIn.replace('{email}', session.email)}</T><Field label={ACCOUNT.newPassword} value={nextPass} onChangeText={setNextPass} secureTextEntry autoCapitalize="none" autoComplete="new-password" accessibilityLabel={ACCOUNT.newPassword} style={{ marginTop: 12 }} /><Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} disabled={nextPass.length < 8} onPress={() => { void changePassword(session, nextPass).then((r) => { setPassNote(r.ok ? ACCOUNT.passwordSaved : r.data.error === 'weak' ? ACCOUNT.weak : ACCOUNT.tryAgain); if (r.ok) setNextPass(''); }); }}>{ACCOUNT.changePassword}</Button>{passNote ? <T kind="small" soft style={{ marginTop: 8 }}>{passNote}</T> : null}<Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => { void saveSession(null).then(() => { setSession(null); setLooks([]); setLink(''); router.replace('/sign-in'); }); }}>{ACCOUNT.signOut}</Button></> : <><T kind="small" soft>{ACCOUNT.keepHelp}</T><Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => router.push('/sign-in')}>{ACCOUNT.signIn}</Button></>}
      </Section>
      <Section title={LOOK.title}>
        <T kind="small" soft>{session ? LOOK.lead : LOOK.needSign}</T>
        <Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => void shareLook()}>{session ? (link ? LOOK.share : LOOK.make) : ACCOUNT.signIn}</Button>
        {link ? <T kind="small" style={{ marginTop: 10 }}>{link}</T> : null}
        {lookNote ? <T kind="small" soft style={{ marginTop: 8 }}>{lookNote}</T> : null}
        {session ? <View style={{ marginTop: 16 }}><T kind="strong">{LOOK.from}</T>{looks.length ? looks.map((x) => <T key={x.id} style={{ paddingVertical: 10 }}>{x.text}</T>) : <T kind="small" soft style={{ marginTop: 8 }}>{LOOK.none}</T>}</View> : null}
      </Section>
      <Section title="Your evening opens at">
        <Chips style={{ marginTop: 8 }}>{half(900, 1380, 30).map((m) => <Chip key={m} on={me.opens === m} onPress={() => save({ opens: m, remindAt: Math.max(me.remindAt, m) })}>{clock(m)}</Chip>)}</Chips>
      </Section>
      <Section title="Remind me at">
        <Chips style={{ marginTop: 8 }}>{half(me.opens, 1430, 15).map((m) => <Chip key={m} on={me.remindAt === m} onPress={() => save({ remindAt: m })}>{clock(m)}</Chip>)}</Chips>
        <T kind="small" soft style={{ marginTop: 8 }}>One a day at most. If you stop opening the app they thin out by themselves, then stop.</T>
      </Section>
      <Section title="My week ends on">
        <Chips style={{ marginTop: 8 }}>{WEEKDAYS.map((d, i) => <Chip key={d} on={me.weekEnds === i} onPress={() => save({ weekEnds: i as Settings['weekEnds'] })}>{d}</Chip>)}</Chips>
      </Section>
      <Section title="Marks">
        {book.marks.filter((m) => !m.until).map((m) => <T key={m.id} style={{ paddingVertical: 8 }}>{`${m.name}, ${m.perWeek} times a week`}</T>)}
        {book.marks.filter((m) => !m.until).length < 7 ? <View style={{ gap: 8, marginTop: 8 }}><Field label="A new mark" value={mark} onChangeText={setMark} placeholder="A mark" accessibilityLabel="A new mark" /><Button quiet onPress={() => { if (!mark.trim()) return; const id = newId(); put([[`mark/${id}`, { id, name: mark.trim(), perWeek: 3, since: me.joined ?? '2026-01-01', until: null } satisfies Mark]]); setMark(''); }}>Add a mark</Button></View> : <T kind="small" soft>Seven is enough.</T>}
      </Section>
      <Section title="What you’re carrying">
        {book.things.filter((t) => t.state !== 'finished' && t.state !== 'stopped').map((t) => <T key={t.id} style={{ paddingVertical: 8 }}>{t.name}</T>)}
        <View style={{ gap: 8, marginTop: 8 }}><Field label="A new thing" value={thing} onChangeText={setThing} placeholder="Something you’re carrying" accessibilityLabel="A new thing" /><Button quiet onPress={() => { if (!thing.trim()) return; const id = newId(); put([[`thing/${id}`, { id, name: thing.trim(), state: 'running', start: null, end: null } satisfies Thing]]); setThing(''); }}>Add it</Button></View>
      </Section>
      <Section title="People">
        {book.people.map((p) => <T key={p.id} style={{ paddingVertical: 8 }}>{p.name}</T>)}
        <View style={{ gap: 8, marginTop: 8 }}><Field label="Someone" value={person} onChangeText={setPerson} placeholder="Someone" accessibilityLabel="Someone" /><Button quiet onPress={() => { if (!person.trim()) return; const id = newId(); put([[`person/${id}`, { id, name: person.trim(), want: null }]]); setPerson(''); }}>Add them</Button></View>
      </Section>
      <Section title="Hide how I felt">
        <T kind="small" soft>Takes the feeling step, the sky and every feeling chart out of the app.</T>
        <Button quiet style={{ alignSelf: 'flex-start', marginTop: 12 }} onPress={() => save({ hideFeel: !me.hideFeel })}>{me.hideFeel ? 'Show how I felt' : 'Hide how I felt'}</Button>
      </Section>
      <Section title="Take it with you">
        <T kind="small" soft>A document you can read, or every record as data. Made on this phone.</T>
        <Chips style={{ marginTop: 12 }}>
          <Button quiet onPress={() => void handOver('evenfall.md', asMarkdown(book, !!me.hideFeel))}>As a document</Button>
          <Button quiet onPress={() => void handOver('evenfall.json', JSON.stringify(book, null, 2))}>As data</Button>
        </Chips>
      </Section>
      <Section title="Delete everything">
        {gone ? <T>It’s gone.</T> : <>
          <T kind="small" soft>This deletes every evening, every review and your account. It can’t be undone. Type delete.</T>
          <Field label="Type delete" value={word} onChangeText={setWord} placeholder="delete" accessibilityLabel="Type delete" style={{ marginTop: 10 }} />
          <Button quiet style={{ alignSelf: 'flex-start', marginTop: 10 }} disabled={word.trim().toLowerCase() !== 'delete'} onPress={() => { void startOver().then(() => { setGone(true); router.replace('/sign-in'); }); }}>Delete everything</Button>
        </>}
      </Section>
      <Section title="Need to talk to someone?"><Button quiet onPress={() => router.push('/support')}>{SUPPORT.link}</Button></Section>
      {demo ? <Section><Button quiet onPress={() => void startOver()}>Leave the made-up year</Button></Section> : null}
    </Page>
  );
}
