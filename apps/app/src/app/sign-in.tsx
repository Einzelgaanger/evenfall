// Sign in or create an account with email and a password. The words come from @app/core.
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ACCOUNT, APP } from '@app/core';
import { Page } from '@/ui/Page';
import { Button, Check, Field, Section, T } from '@/ui/bits';
import { leave } from '@/ui/leave';
import { agreeProfile, forgotPassword, loadSession, readProfile, signIn, signUp } from '@/store/account';
import { useAuth } from '@/store/session';
import { useStore } from '@/store/store';
import { dayNow, DEFAULTS } from '@/store/store';
import { usePad, useWide } from '@/ui/layout';
import { openYearReview } from '@/site';
import { SignSky } from '@/ui/SignSky';

export default function SignIn() {
  const { me, put, now } = useStore(), pad = usePad(), wide = useWide(), next = useLocalSearchParams<{ next?: string }>().next, { signedIn, refresh } = useAuth();
  const [mode, setMode] = useState<'in' | 'up' | 'forgot'>('up'), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [needAgree, setNeedAgree] = useState(false);
  const [age, setAge] = useState(false), [agree, setAgree] = useState(false), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [go, setGo] = useState(false);
  useEffect(() => { if (go && signedIn) finish(); }, [go, signedIn]);
  const fail = (error?: string) => setNote(error === 'not_ready' ? ACCOUNT.missing : error === 'bad_email' ? ACCOUNT.badEmail : error === 'weak' ? ACCOUNT.weak : error === 'taken' ? ACCOUNT.taken : error === 'bad_password' ? ACCOUNT.badPassword : ACCOUNT.tryAgain);
  const enter = async () => {
    setBusy(true); setNote('');
    const r = mode === 'up' ? await signUp(email.trim(), password) : await signIn(email.trim(), password);
    setBusy(false);
    if (!r.ok) return fail(r.data.error);
    if ((r.data as { confirm?: boolean }).confirm) return setNote(ACCOUNT.confirm);
    const session = await loadSession();
    if (!session) return fail();
    const p = await readProfile(session);
    if (!p.ok) return fail(p.data.error);
    if (!(p.data as { agreed?: boolean }).agreed) return setNeedAgree(true);
    await refresh();
    setGo(true);
  };
  const sendReset = async () => {
    setBusy(true); setNote('');
    const r = await forgotPassword(email.trim());
    setBusy(false);
    if (!r.ok) return fail(r.data.error);
    setNote(ACCOUNT.resetSent);
  };
  const finish = () => {
    if (!me.joined) put([['settings', { ...DEFAULTS, ...me, name: me.name, joined: dayNow(now) }]]);
    if (next === 'year') openYearReview();
    else router.replace('/');
  };
  const saveAgree = async () => {
    const session = await loadSession();
    if (!session) return fail();
    setBusy(true);
    const r = await agreeProfile(session, me.name);
    setBusy(false);
    if (!r.ok) return fail(r.data.error);
    await refresh();
    setGo(true);
  };
  const title = needAgree ? ACCOUNT.keep : mode === 'forgot' ? ACCOUNT.forgot : mode === 'up' ? ACCOUNT.signUp : ACCOUNT.title;
  const lead = needAgree ? ACCOUNT.keepHelp : mode === 'forgot' ? ACCOUNT.forgotLead : mode === 'up' ? ACCOUNT.signUpLead : ACCOUNT.lead;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Page look="day" flush>
        <SignSky />
        <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>
          <View style={{ paddingHorizontal: pad, paddingTop: 22, paddingBottom: 8 }}>
            <T kind="small" soft>{APP.name}</T>
            <T kind="title" style={{ marginTop: 6, fontSize: wide ? 44 : 32, lineHeight: wide ? 50 : 37 }}>{title}</T>
            <T soft style={{ marginTop: 8, fontSize: 17 }}>{lead}</T>
            <T kind="small" soft style={{ marginTop: 8 }}>{APP.line}</T>
          </View>
          {me.joined ? <View style={{ paddingHorizontal: pad }}>
            <Pressable accessibilityRole="button" onPress={leave} style={{ minHeight: 44, justifyContent: 'center' }}><T soft>Back</T></Pressable>
          </View> : null}
          {needAgree ? <Section first>
            <Pressable accessibilityRole="checkbox" aria-checked={age} onPress={() => setAge(!age)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Check state={age ? 'done' : null} /><T style={{ flex: 1 }}>{ACCOUNT.age}</T></Pressable>
            <Pressable accessibilityRole="checkbox" aria-checked={agree} onPress={() => setAgree(!agree)} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Check state={agree ? 'done' : null} /><T style={{ flex: 1 }}>{ACCOUNT.agree}</T></Pressable>
            <Button disabled={!age || !agree || busy} onPress={() => void saveAgree()}>{ACCOUNT.continue}</Button>
          </Section> : mode === 'forgot' ? <Section first>
            <Field label={ACCOUNT.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" accessibilityLabel={ACCOUNT.email} />
            <Button style={{ marginTop: 16 }} disabled={busy || !email.trim()} onPress={() => void sendReset()}>{ACCOUNT.sendReset}</Button>
            <Button quiet style={{ marginTop: 10 }} onPress={() => { setMode('in'); setNote(''); }}>{ACCOUNT.backToSignIn}</Button>
          </Section> : <Section first>
            <View style={{ gap: 14 }}>
              <Field label={ACCOUNT.email} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" accessibilityLabel={ACCOUNT.email} />
              <Field label={ACCOUNT.password} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={mode === 'up' ? 'new-password' : 'password'} accessibilityLabel={ACCOUNT.password} />
              {mode === 'up' ? <T kind="small" soft>{ACCOUNT.passwordHelp}</T> : null}
            </View>
            <Button style={{ marginTop: 16 }} disabled={busy || !email.trim() || password.length < (mode === 'up' ? 8 : 1)} onPress={() => void enter()}>{mode === 'up' ? ACCOUNT.create : ACCOUNT.enter}</Button>
            {mode === 'in' ? <Button quiet style={{ marginTop: 10 }} onPress={() => { setMode('forgot'); setNote(''); }}>{ACCOUNT.forgot}</Button> : null}
            <Button quiet style={{ marginTop: 10 }} onPress={() => { setMode(mode === 'up' ? 'in' : 'up'); setNote(''); }}>{mode === 'up' ? ACCOUNT.haveAccount : ACCOUNT.needAccount}</Button>
          </Section>}
          {note ? <Section><T>{note}</T></Section> : null}
        </View>
      </Page>
    </KeyboardAvoidingView>
  );
}
