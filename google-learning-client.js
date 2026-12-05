(() => {
  'use strict';
  const config = {
    apiKey: 'AIzaSyBWKwJ6zfuUQHyjX4cAO5nvAabRGtOvu5Q',
    authDomain: 'english-learning-861ff.firebaseapp.com',
    projectId: 'english-learning-861ff',
    appId: '1:935961797477:web:7a3c77cd8ed31f9220778c'
  };
  const sdk = 'https://www.gstatic.com/firebasejs/13.4.0/';
  const hint = 'wordstudy-google-session';
  let authentication;
  let firestore;

  async function loadAuth() {
    const [core, authApi] = await Promise.all([
      import(sdk + 'firebase-app.js'),
      import(sdk + 'firebase-auth.js')
    ]);
    const app = core.initializeApp(config);
    return {app, authApi, auth: authApi.getAuth(app)};
  }

  function authClient() {
    authentication ??= loadAuth().catch(error => {
      authentication = undefined;
      throw error;
    });
    return authentication;
  }

  function wasSignedIn() {
    try {return localStorage.getItem(hint) === '1';}
    catch {return false;}
  }

  async function watchIdentity(receive) {
    const {auth, authApi} = await authClient();
    return authApi.onAuthStateChanged(auth, user => {
      try {
        if (user) localStorage.setItem(hint, '1');
        else localStorage.removeItem(hint);
      } catch {}
      receive(user ? {
        id:user.uid, email:user.email || '', name:user.displayName || '', photo:user.photoURL || ''
      } : null);
    });
  }

  async function signIn() {
    const {auth, authApi} = await authClient();
    const provider = new authApi.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    await authApi.signInWithPopup(auth, provider);
  }

  async function signOut() {
    const {auth, authApi} = await authClient();
    await authApi.signOut(auth);
  }

  async function documentKey(id) {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
  }

  async function openHistory(userId) {
    const {app, auth} = await authClient();
    firestore ??= import(sdk + 'firebase-firestore.js').catch(error => {
      firestore = undefined;
      throw error;
    });
    const dbApi = await firestore;
    const db = dbApi.getFirestore(app);
    const collection = dbApi.collection(db, 'users', userId, 'learning');
    const profile = dbApi.doc(db,'users',userId,'settings','profile');
    function checkUser() {
      if (auth.currentUser?.uid !== userId) throw new Error('帳號已切換');
    }
    return {
      listenProfile(receive, fail) {
        checkUser();
        return dbApi.onSnapshot(profile, document => {
          if (auth.currentUser?.uid === userId) receive(document.data() || {});
        }, fail);
      },
      saveProfile(changes) {
        checkUser();
        return dbApi.setDoc(profile,changes,{merge:true});
      },
      listen(receive, fail) {
        checkUser();
        return dbApi.onSnapshot(collection, {includeMetadataChanges:true}, snapshot => {
          if (auth.currentUser?.uid !== userId) return;
          receive(snapshot.docChanges().filter(change => change.type !== 'removed')
            .map(change => change.doc.data()), snapshot.metadata.fromCache);
        }, fail);
      },
      async save(events) {
        const refs = await Promise.all(events.map(async event => dbApi.doc(collection, await documentKey(event.id))));
        return dbApi.runTransaction(db, async transaction => {
          checkUser();
          const rows = await Promise.all(refs.map(ref => transaction.get(ref)));
          checkUser();
          return events.map((event, index) => {
            const old = rows[index].data();
            if (old?.deleted || (old && !event.deleted && (old.at > event.at
                || (old.at === event.at && (old.term || !event.term))))) return old;
            transaction.set(refs[index], event);
            return event;
          });
        });
      }
    };
  }

  window.wordstudyGoogle = {wasSignedIn, watchIdentity, signIn, signOut, openHistory};
})();
