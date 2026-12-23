import {register,login,resetPassword,onUser,authMsg} from './auth.js';
import {normEmail} from './util.js';
import {configError} from './firebase.js';
import {showFatal} from './fatal.js';
if(configError)showFatal('Firebase is not configured',configError);else init();
function init(){
const $=id=>document.getElementById(id),f=$('f'),M={in:['Welcome back','Sign in to your account.','Sign in'],up:['Create your account','Start tracking your money.','Create account'],reset:['Reset password','We will email you a reset link.','Send reset link']};
let mode='in',busy=false;const home=()=>location.replace('index.html');
function show(m){mode=m;$('ln').hidden=m!='up';$('lp').hidden=m=='reset';$('lc').hidden=m!='up';$('ttl').textContent=M[m][0];$('sub').textContent=M[m][1];$('go').textContent=M[m][2];$('err').textContent=$('ok').textContent='';
f.elements.pw.autocomplete=m=='up'?'new-password':'current-password';
$('links').innerHTML=m=='in'?'<a class=link href="#" data-m=reset>Forgot password?</a> &nbsp; <a class=link href="#" data-m=up>Create an account</a>':'<a class=link href="#" data-m=in>Back to sign in</a>'}
$('links').onclick=e=>{const a=e.target.closest('[data-m]');if(a){e.preventDefault();show(a.dataset.m)}};
f.onsubmit=async e=>{e.preventDefault();if(busy)return;const d=Object.fromEntries(new FormData(f)),email=normEmail(d.email),name=d.name.trim();$('err').textContent=$('ok').textContent='';
const bad=!/^\S+@\S+\.\S+$/.test(email)?'Enter a valid email address.':mode=='reset'?'':mode=='up'&&(name.length<2||name.length>50)?'Enter your name (2 to 50 characters).':mode=='up'&&d.pw.length<8?'Use a password of at least 8 characters.':mode=='up'&&d.pw!=d.pw2?'The passwords do not match.':mode=='in'&&!d.pw?'Enter your password.':'';
if(bad)return $('err').textContent=bad;
busy=true;$('go').disabled=true;$('go').textContent='Please wait...';
try{if(mode=='reset'){await resetPassword(email);$('ok').textContent='If an account exists for that email, a reset link is on its way.'}
else{mode=='up'?await register(name,email,d.pw):await login(email,d.pw);return home()}}
catch(x){console.error(x);$('err').textContent=authMsg(x)}finally{busy=false;$('go').disabled=false;$('go').textContent=M[mode][2]}};
onUser(u=>{if(u&&!busy)home()});show('in')}
