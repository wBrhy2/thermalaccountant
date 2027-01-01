(function(){var e=Object.defineProperty,t=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(e){throw n=[e],e}},n=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r},r,i,a,o,s,c,l,u,d,f=t((()=>{r=globalThis,i=r.ShadowRoot&&(r.ShadyCSS===void 0||r.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,a=Symbol(),o=new WeakMap,s=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(i&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=o.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&o.set(t,e))}return e}toString(){return this.cssText}},c=e=>new s(typeof e==`string`?e:e+``,void 0,a),l=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]);return new s(n,e,a)},u=(e,t)=>{if(i)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),i=r.litNonce;i!==void 0&&t.setAttribute(`nonce`,i),t.textContent=n.cssText,e.appendChild(t)}},d=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return c(t)})(e):e})),p,m,h,ee,g,te,ne,re,ie,ae,oe,se,ce,le,_,ue=t((()=>{f(),{is:p,defineProperty:m,getOwnPropertyDescriptor:h,getOwnPropertyNames:ee,getOwnPropertySymbols:g,getPrototypeOf:te}=Object,ne=globalThis,re=ne.trustedTypes,ie=re?re.emptyScript:``,ae=ne.reactiveElementPolyfillSupport,oe=(e,t)=>e,se={toAttribute(e,t){switch(t){case Boolean:e=e?ie:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ce=(e,t)=>!p(e,t),le={attribute:!0,type:String,converter:se,reflect:!1,useDefault:!1,hasChanged:ce},Symbol.metadata??=Symbol(`metadata`),ne.litPropertyMetadata??=new WeakMap,_=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=le){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&m(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??le}static _$Ei(){if(this.hasOwnProperty(oe(`elementProperties`)))return;let e=te(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(oe(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(oe(`properties`))){let e=this.properties,t=[...ee(e),...g(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(d(e))}else e!==void 0&&t.push(d(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return u(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?se:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?se:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??ce)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}},_.elementStyles=[],_.shadowRootOptions={mode:`open`},_[oe(`elementProperties`)]=new Map,_[oe(`finalized`)]=new Map,ae?.({ReactiveElement:_}),(ne.reactiveElementVersions??=[]).push(`2.1.2`)}));function de(e,t){if(!we(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return ge===void 0?t:ge.createHTML(t)}function fe(e,t,n=e,r){if(t===Fe)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=Ce(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=fe(e,i._$AS(e,t.values),i,r)),t}var pe,me,he,ge,_e,ve,ye,be,xe,Se,Ce,we,Te,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,v,y,Fe,b,Ie,Le,Re,ze,Be,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe=t((()=>{pe=globalThis,me=e=>e,he=pe.trustedTypes,ge=he?he.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,_e=`$lit$`,ve=`lit$${Math.random().toFixed(9).slice(2)}$`,ye=`?`+ve,be=`<${ye}>`,xe=document,Se=()=>xe.createComment(``),Ce=e=>e===null||typeof e!=`object`&&typeof e!=`function`,we=Array.isArray,Te=e=>we(e)||typeof e?.[Symbol.iterator]==`function`,Ee=`[ 	
\f\r]`,De=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Oe=/-->/g,ke=/>/g,Ae=RegExp(`>|${Ee}(?:([^\\s"'>=/]+)(${Ee}*=${Ee}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),je=/'/g,Me=/"/g,Ne=/^(?:script|style|textarea|title)$/i,Pe=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),v=Pe(1),y=Pe(2),Pe(3),Fe=Symbol.for(`lit-noChange`),b=Symbol.for(`lit-nothing`),Ie=new WeakMap,Le=xe.createTreeWalker(xe,129),Re=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=De;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===De?c[1]===`!--`?o=Oe:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=Ae):(Ne.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=Ae):o=ke:o===Ae?c[0]===`>`?(o=i??De,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?Ae:c[3]===`"`?Me:je):o===Me||o===je?o=Ae:o===Oe||o===ke?o=De:(o=Ae,i=void 0);let d=o===Ae&&e[t+1].startsWith(`/>`)?` `:``;a+=o===De?n+be:l>=0?(r.push(s),n.slice(0,l)+_e+n.slice(l)+ve+d):n+ve+(l===-2?t:d)}return[de(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},ze=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Re(t,n);if(this.el=e.createElement(l,r),Le.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Le.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(_e)){let t=u[o++],n=i.getAttribute(e).split(ve),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ue:r[1]===`?`?We:r[1]===`@`?Ge:He}),i.removeAttribute(e)}else e.startsWith(ve)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Ne.test(i.tagName)){let e=i.textContent.split(ve),t=e.length-1;if(t>0){i.textContent=he?he.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],Se()),Le.nextNode(),c.push({type:2,index:++a});i.append(e[t],Se())}}}else if(i.nodeType===8){if(i.data===ye)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(ve,e+1))!==-1;)c.push({type:7,index:a}),e+=ve.length-1}}a++}}static createElement(e,t){let n=xe.createElement(`template`);return n.innerHTML=e,n}},Be=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??xe).importNode(t,!0);Le.currentNode=r;let i=Le.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Ve(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ke(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Le.nextNode(),a++)}return Le.currentNode=xe,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Ve=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=b,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=fe(this,e,t),Ce(e)?e===b||e==null||e===``?(this._$AH!==b&&this._$AR(),this._$AH=b):e!==this._$AH&&e!==Fe&&this._(e):e._$litType$===void 0?e.nodeType===void 0?Te(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==b&&Ce(this._$AH)?this._$AA.nextSibling.data=e:this.T(xe.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=ze.createElement(de(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Be(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Ie.get(e.strings);return t===void 0&&Ie.set(e.strings,t=new ze(e)),t}k(t){we(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(Se()),this.O(Se()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=me(e).nextSibling;me(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},He=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=b,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=b}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=fe(this,e,t,0),a=!Ce(e)||e!==this._$AH&&e!==Fe,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=fe(this,r[n+o],t,o),s===Fe&&(s=this._$AH[o]),a||=!Ce(s)||s!==this._$AH[o],s===b?e=b:e!==b&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===b?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ue=class extends He{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===b?void 0:e}},We=class extends He{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==b)}},Ge=class extends He{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=fe(this,e,t,0)??b)===Fe)return;let n=this._$AH,r=e===b&&n!==b||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==b&&(n===b||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ke=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){fe(this,e)}},qe={M:_e,P:ve,A:ye,C:1,L:Re,R:Be,D:Te,V:fe,I:Ve,H:He,N:We,U:Ge,B:Ue,F:Ke},Je=pe.litHtmlPolyfillSupport,Je?.(ze,Ve),(pe.litHtmlVersions??=[]).push(`3.3.2`),Ye=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Ve(t.insertBefore(Se(),e),e,void 0,n??{})}return i._$AI(e),i}})),Ze,x,Qe,$e=t((()=>{ue(),ue(),Xe(),Xe(),Ze=globalThis,x=class extends _{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ye(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Fe}},x._$litElement$=!0,x.finalized=!0,Ze.litElementHydrateSupport?.({LitElement:x}),Qe=Ze.litElementPolyfillSupport,Qe?.({LitElement:x}),(Ze.litElementVersions??=[]).push(`4.2.2`)})),et=t((()=>{})),S=t((()=>{ue(),Xe(),$e(),et()})),C,tt=t((()=>{C=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})}}));function w(e){return(t,n)=>typeof n==`object`?rt(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}var nt,rt,it=t((()=>{ue(),nt={attribute:!0,type:String,converter:se,reflect:!1,hasChanged:ce},rt=(e=nt,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)}}));function T(e){return w({...e,state:!0,attribute:!1})}var at=t((()=>{it()})),ot=t((()=>{})),st,ct=t((()=>{st=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n)}));function lt(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return st(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return st(n,r,{get(){return a(this)}})}}var ut=t((()=>{ct()})),dt=t((()=>{})),ft=t((()=>{})),pt=t((()=>{})),mt=t((()=>{})),E=t((()=>{tt(),it(),at(),ot(),ut(),dt(),ft(),pt(),mt()}));S(),E();var ht=[`heat_min`,`heat_max`,`cool_min`,`cool_max`,`swing`],gt={heat_min:17,heat_max:28,cool_min:18,cool_max:30,swing:3};function _t(e,t){let n={...e};for(let e of ht){let r=t[e];typeof r==`number`&&!Number.isNaN(r)&&(n[e]=r)}return n}var vt=[`fan_only`,`dry`,`device_auto`,`off`],yt={en:{"panel.title":`ThermalAccountant`,"panel.tab.rooms":`Rooms`,"panel.tab.settings":`Settings`,"panel.tab.activity":`Activity`,"panel.loading":`Loading…`,"panel.load_error":`Rooms could not be loaded: {error}`,"panel.no_areas":`No areas configured in Home Assistant.`,"panel.no_areas_hint":`Add areas under Settings › Areas in Home Assistant.`,"badge.beta":`Beta`,"badge.beta_hint":`New and still being worked on, may change in the next updates.`,"common.learn_more":`Learn more`,"panel.stat.vacation":`Vacation`,"panel.floor_other":`Other`,"savings.label":`Savings`,"savings.saved_before":`ThermalAccountant has helped you save`,"savings.saved_after":`so far`,"savings.cost_more_before":`ThermalAccountant has cost you`,"savings.cost_more_after":`more so far`,"savings.next_year_before":`ThermalAccountant will help you save`,"savings.next_year_after":`over the next year`,"savings.next_year_cost_more_before":`Estimated extra cost of`,"savings.next_year_cost_more_after":`over the next year`,"savings.starting":`Savings tracking starts with your first priced control cycle.`,"savings.projection_pending":`Your next-year estimate appears after 7 days of tracking.`,"savings.compare":`Calculated cost {actual} vs {baseline} for a standard day/night thermostat`,"savings.info":`Estimated from ThermalAccountant's heating and cooling energy at your configured energy prices. The comparison is a plain set-temperature thermostat holding your comfort target by day and eco target at night, with no price-aware timing or planning. The next-year figure averages your trailing 365 days.`,"room.back":`Back to rooms`,"room.back_to_room":`Back to the room`,"room.back_to_analytics":`Back to analytics`,"room.section.climate_mode":`Climate Mode`,"room.section.schedule":`Schedule & temperatures`,"room.section.devices":`Devices`,"room.section.sensors":`Sensors`,"room.control_mode.full_control":`Full Control`,"room.control_mode.managed":`Managed`,"room.control_mode.full_control_info":`A room sensor measures the temperature. ThermalAccountant decides from it when to heat or cool and sets the devices accordingly. Along the way it learns how fast the room warms up and cools down again, and plans ahead with that.`,"room.control_mode.managed_info":`ThermalAccountant gives the devices the target temperature (from schedule, temporary temperature or vacation), they regulate with their own sensor. The model learns along, but nothing is controlled by it. With a temperature sensor under Sensors, ThermalAccountant controls the room itself.`,"room.error_save_fallback":`Not saved`,"room.climate_control_toggle":`Climate control`,"room.outdoor_toggle":`Outdoor area`,"room.outdoor_hint":`Measure only: no control, no mold protection, no learning.`,"room.alias.placeholder":`Custom display name`,"room.alias.clear":`Reset to area name`,"override.comfort":`Comfort`,"override.eco":`Eco`,"override.custom":`Custom`,"override.target":`Target`,"override.heat_to":`Heat to`,"override.cool_above":`Cool above`,"override.invalid_band":`Cooling target must be at or above the heating target`,"override.error_set":`Failed to change the temperature`,"override.error_clear":`Failed to end the temporary temperature`,"hero.target":`Target`,"hero.remaining":`{time} remaining`,"hero.heat_source_primary":`Heating with: radiators`,"hero.heat_source_secondary":`Heating with: AC`,"hero.heat_source_both":`Heating with: radiators and AC`,"hero.permanent":`Permanent`,"hero.waiting":`Waiting for readings…`,"hero.not_configured":`Not configured yet`,"hero.rhc_learning_paused":`Learning paused`,"hero.rhc_learning_paused.outdoor_unavailable":`To learn, ThermalAccountant needs an outdoor temperature. The outdoor sensor reports nothing right now and no weather forecast is set. Set up one of them under Settings › Sensors & data sources.`,"hero.compressor_protection_min_off":`Compressor protection: minimum off time`,"hero.compressor_protection_min_run":`Compressor protection: minimum run time`,"hero.compressor_protection_info":`This room shares an outdoor unit with other rooms. So the compressor does not keep switching on and off, it has to run for a minimum time and then stay off for a minimum time. Until then this device does not switch.`,"hero.coil_dry":`Drying ({time})`,"hero.coil_dry_drain":`Draining ({time})`,"hero.coil_dry_info":`The AC is drying its evaporator and switches off afterwards. If the room needs cooling, it stops at once.`,"card.target":`Target`,"card.waiting":`Waiting for readings…`,"card.humidity":`{value} humidity`,"card.thermostat":`Thermostat`,"card.ac":`AC`,"card.climate_device":`device`,"card.climate_devices":`devices`,"card.temp_sensor":`temperature sensor`,"card.temp_sensors":`temperature sensors`,"card.no_climate":`No device to heat or cool`,"card.outdoor":`Outdoor`,"card.rhc_active":`RHC active`,"card.rhc_learning":`RHC learning`,"card.compressor_min_run":`Min run {time}`,"card.compressor_min_off":`Min off {time}`,"card.not_controlled":`Not controlled by ThermalAccountant`,"mode.auto":`Auto`,"mode.auto_desc":`Heats or cools, depending on where the room is against its target`,"mode.auto_desc_heat":`Heats when the room is too cold. Cooling needs an AC`,"mode.auto_desc_cool":`Cools when the room is too warm. No device here can heat`,"mode.heat_only":`Heat Only`,"mode.heat_only_desc":`Heats only. Next to thermostats the AC heats only with "Choose heat source" on`,"mode.heat_only_desc_plain":`Heats only, never cools`,"mode.cool_only":`Cool Only`,"mode.cool_only_desc":`Cools with the AC only, thermostats stay off`,"mode.cool_only_desc_plain":`Cools only, never heats`,"mode.fan_only":`Fan Only`,"mode.fan_only_desc":`No heating or cooling; the ACs just circulate air`,"mode.dry":`Dry`,"mode.dry_desc":`No ThermalAccountant heating or cooling; the ACs run their dry mode`,"mode.device_auto":`Device Auto`,"mode.device_auto_desc":`No ThermalAccountant control; the ACs run their own automatic mode`,"mode.off":`Off`,"mode.off_desc":`Devices switched off; picking another mode turns control back on`,"mode.unsupported":`No device in this room can do this. Pick another mode.`,"mode.heating":`Heating`,"mode.cooling":`Cooling`,"mode.idle":`Standby`,"schedule.selector_label":`Switch schedules with`,"schedule.selector_value_boolean":`Current: {value}`,"schedule.selector_value_number":`Current value: {value}`,"schedule.selector_warning":`Several schedules but nothing to switch them: only the first one applies.`,"schedule.off_action_label":`When the schedule is off`,"schedule.off_action_eco":`Use eco temperature`,"schedule.off_action_off":`Turn off devices`,"schedule.state_active":`Active`,"schedule.today_blocks":`Today: {times}`,"schedule.today_none":`No schedule blocks today`,"schedule.state_inactive":`Inactive`,"schedule.state_unreachable":`Unreachable`,"schedule.no_schedules":`No schedule yet`,"schedule.removed":`Schedule “{name}” removed from this room`,"schedule.done":`Done`,"schedule.preheat_label":`Pre-heat before schedule blocks`,"schedule.preheat_hint":`Turn off for rooms that should not warm up beforehand, e.g. a bedroom at night. Heating then starts only shortly before the block.`,"schedule.preheat_precool_hint":`Turn off for rooms that should not warm up or cool down beforehand, e.g. a bedroom at night. Heating and cooling then start only shortly before the block.`,"schedule.preheat_precool_label":`Pre-heat and pre-cool before schedule blocks`,"schedule.precool_hint":`Turn off for rooms that should not cool down beforehand. Cooling then starts only shortly before the block.`,"schedule.precool_label":`Pre-cool before schedule blocks`,"schedule.follow_device_setpoint_label":`Take over changes made on the device`,"schedule.follow_device_setpoint_hint":`Only for devices that report their setpoint to Home Assistant. Leave it off if a device or an automation changes the setpoint by itself (own schedule, frost or window protection).`,"schedule.view_selector_prefix":`Active schedule selected by:`,"schedule.help_temps_title":`Where does the target come from?`,"schedule.help_temps":`The first rule that applies wins:`,"schedule.help_temps_1":`<strong>Temporary temperature</strong>: comfort, eco or custom, picked on the room or the dashboard card.`,"schedule.help_temps_2":`<strong>Vacation</strong>: the vacation temperature from the settings.`,"schedule.help_temps_3":`<strong>Nobody home</strong>: eco, or devices off, as set under presence.`,"schedule.help_temps_4":`<strong>Schedule</strong>: inside a block its own temperature, else comfort. Outside all blocks eco, or devices off. Without a schedule comfort.`,"schedule.help_temps_adjust":`On top of that: an empty room (occupancy sensors) keeps the schedule at eco at most, the electricity price can shift the schedule target, and mold protection raises the heat target.`,"schedule.help_block_title":`Temperature per block`,"schedule.help_block":`In the schedule editor every block can get its own temperature. Schedules from YAML take a <code>temperature</code> in the block's data:`,"schedule.help_block_note":`A block without its own temperature uses comfort.`,"schedule.help_split_title":`Separate heating/cooling targets per block`,"schedule.help_split":`In rooms set to Auto, a block gets separate heating and cooling targets with <code>heat_temperature</code> and <code>cool_temperature</code>:`,"schedule.help_split_note":`If one of them is missing, comfort applies for that side. Both take priority over <code>temperature</code>.`,"schedule.help_multi_title":`Multiple schedules`,"schedule.help_multi":`A room can have several schedules. A <strong>switch entity</strong> picks the one that applies: an <code>input_boolean</code> (off = schedule 1, on = schedule 2) or an <code>input_number</code> (the value is the number). Without one only the first applies.`,"schedule.column_comfort":`Comfort`,"schedule.column_eco":`Eco`,"schedule.row_heat":`Heat`,"schedule.row_cool":`Cool`,"schedule.comfort_hint":`Applies while the schedule is on and its block has no temperature of its own. Without a schedule comfort always applies.`,"schedule.eco_hint":`Applies when the schedule is off, nobody is home or the room is empty, depending on your settings, and when you pick Eco.`,"schedule.from_schedule":`{temp} from the schedule`,"schedule.fallback":`Comfort · {temp}`,"schedule.block_temp_rejected":`Values outside the valid range {min}–{max}\xA0{unit}: {values}. The comfort target applies instead. Typo in the schedule?`,"schedule.eco_detail":`Eco · {temp}`,"schedule.off_detail":`Off · devices off`,"devices.no_climate":`There is no thermostat or AC in this area.`,"devices.occupancy_eco":`Eco when the room is empty`,"devices.occupancy_eco_delay":`Delay before eco`,"devices.occupancy_eco_view":`Eco after {time} without occupancy`,"devices.occupancy_manual":`Manual while occupied`,"devices.occupancy_manual_delay":`Delay before resuming`,"devices.occupancy_manual_view":`Left to the device while occupied · resumes {time} after empty`,"devices.window_open_delay":`Pause after`,"devices.window_close_delay":`Resume after`,"devices.other_area":`Other area`,"devices.type_thermostat":`Thermostat`,"devices.type_ac":`AC`,"devices.type_label":`Type`,"devices.heating_system_type":`Heating system`,"devices.heating_system_type_info":`Radiators and especially underfloor heating keep giving off heat after they stop. ThermalAccountant counts this afterglow and overshoots less. Underfloor heating also runs longer at a time.`,"devices.system_type_none":`Standard`,"devices.system_type_radiator":`Radiator`,"devices.system_type_underfloor":`Underfloor heating`,"devices.underfloor_delay_hint":`Underfloor heating reacts slowly. Pause only after the window has been open for at least 5 minutes.`,"devices.heating_system_type_boost_hint":`If the heating system has changed, pick "Re-learn faster" for the room under Settings › Model training.`,"devices.idle_action":`When idle`,"devices.idle_action_off":`Turn off`,"devices.idle_action_fan_only":`Fan only`,"devices.idle_action_setback":`Setback`,"devices.setback_auto_off":`Turn off after an hour without demand`,"devices.idle_action_low":`Low setpoint`,"devices.idle_fan_mode":`Fan speed`,"devices.idle_fan_mode_keep":`Keep current speed`,"devices.setpoint_mode":`Setpoint mode`,"devices.setpoint_mode_proportional":`Proportional`,"devices.setpoint_mode_direct":`Direct`,"devices.setpoint_offset":`Setpoint offset`,"devices.coil_dry_on":`Always on`,"devices.coil_dry_off":`Always off`,"devices.coil_dry_minutes":`Drying time`,"devices.coil_dry_mode":`Drying mode`,"devices.coil_dry_mode_fan_only":`Fan only`,"devices.coil_dry_mode_dry":`Dehumidify`,"devices.coil_dry_minutes_own":`Own duration`,"devices.coil_dry_mode_inherit":`As global ({value})`,"devices.coil_dry_fan_mode":`Fan speed while drying`,"devices.coil_dry_fan_mode_inherit":`As global ({value})`,"devices.coil_dry_fan_mode_keep":`Keep current speed`,"devices.coil_dry_global_off_hint":`Evaporator drying is off in the settings, so it does not run for this device. Turn it on there, or set this device to "Always on".`,"devices.valve_protection_excluded":`Excluded from valve protection`,"devices.valve_direct_control":`Direct valve control`,"devices.valve_opening_entity":`Valve opening degree`,"devices.valve_closing_entity":`Valve closing degree`,"devices.valve_idle_opening_entity":`Valve opening while idle`,"devices.valve_closing_mode":`Second value is`,"devices.valve_closing_mode_closing_degree":`Closing degree`,"devices.valve_closing_mode_idle_opening":`Idle opening`,"devices.valve_direct_badge":`Direct valve`,"devices.info.intro":`What each setting does is under the info icon next to it. How ThermalAccountant drives thermostats and ACs is in the documentation.`,"hero.window_open":`Window open, paused`,"card.window_open":`Window open`,"room.section.covers":`Covers & blinds`,"room.section.boundaries":`Interior boundaries`,"detail.boundaries.none":`No interior boundaries: this room only exchanges heat with the outdoors.`,"detail.boundaries.add":`Add a connection`,"detail.boundaries.add_hint":`An opening is a doorless connection (hallway, kitchen to dining). A door tracks its open/closed sensor. Heat that flows here is separate from the loss to outdoors.`,"detail.boundaries.neighbor":`Other side`,"detail.boundaries.kind":`Type`,"detail.boundaries.kind_opening":`Opening`,"detail.boundaries.kind_door":`Door`,"detail.boundaries.sensor":`Open/closed sensor`,"detail.boundaries.delete":`Remove this connection`,"detail.boundaries.save":`Add`,"detail.boundaries.cancel":`Cancel`,"detail.boundaries.new_section":`New section...`,"detail.boundaries.section_name":`Section name`,"detail.boundaries.create_section":`Create the section`,"detail.boundaries.err_no_neighbor":`Pick the section on the other side first.`,"detail.boundaries.state_open":`open`,"detail.boundaries.state_closed":`closed`,"detail.boundaries.state_unknown":`state unknown`,"detail.boundaries.state_default":`assumed {state}`,"detail.boundaries.to":`to`,"detail.boundaries.declared_in":`Declared in {name} - edit there`,"detail.boundaries.mirrored_hint":`These connections are declared from the other room. They count here too, but can only be edited there, so they are left out of the pickers.`,"detail.boundaries.new_connection":`New connection`,"detail.boundaries.default_state":`Assumed state without sensor`,"detail.boundaries.help_body":`Each connection is declared once, on one side, toward a section of the house from the Rooms tab. The other room sees it too and cannot declare it again - edit it on the side that declares it, which the row names. An opening is a doorless connection that always exchanges heat. A door follows its open/closed sensor; without a sensor the assumed state applies. How much heat crosses a connection, and by which law, is not set here: the backend assigns it and learns the effective values from the rooms' temperatures. A section that is not set up yet gets set up when picked, and a new section created here becomes a real room on the Rooms tab.`,"covers.auto_control":`Control covers automatically`,"covers.auto_control_hint":`Off: ThermalAccountant does not move the covers at all, not by schedule and not at night either.`,"covers.deploy_threshold":`Deploy threshold`,"covers.deploy_threshold_hint":`Covers go down when the sun is expected to heat the room this far past the target.`,"covers.min_position":`Lowest shading position`,"covers.min_position_hint":`Sun protection never closes the covers further. 0 = fully closed.`,"covers.override_minutes":`Pause after manual move`,"covers.override_minutes_hint":`How long the automation waits after you move a cover by hand. 0 = no pause.`,"covers.no_covers":`No covers yet.`,"covers.shading_active":`Shading active`,"covers.no_shading":`No shading right now`,"covers.auto_paused":`Automation paused, cover moved by hand`,"covers.auto_paused_until":`Automation paused until`,"covers.resume_auto":`Resume automation`,"covers.night_close":`Close at night`,"covers.night_close_hint":`Closes at sunset and opens at sunrise.`,"covers.night_close_active":`Night closing active`,"covers.window_hold":`Wait for closed windows`,"covers.window_hold_hint":`While a window or door sensor of this room reports open, ThermalAccountant does not lower the covers and catches up once it is closed. For covers that would hit an open window (inside covers, roof windows). A cover that is already moving is not stopped.`,"covers.window_hold_active":`Window open, covers wait`,"covers.schedule_group_title":`Schedule`,"covers.solar_group_title":`Sun protection`,"covers.schedule_section_hint":`Force position: the schedule sets the position. Allow solar protection: ThermalAccountant shades only while the schedule is on.`,"covers.add_schedule":`Add schedule`,"covers.schedule_mode_force":`Force position`,"covers.schedule_mode_gate":`Allow solar protection`,"covers.schedule_selector":`Switch schedules with`,"covers.schedule_selector_hint":`input_boolean: off = schedule 1, on = schedule 2. input_number: the value picks the schedule number.`,"covers.schedule_selector_warning":`Several schedules but nothing to switch them: only the first one applies.`,"covers.schedule_state_active":`Active`,"covers.schedule_state_inactive":`Inactive`,"covers.schedule_state_unreachable":`Unreachable`,"covers.schedule_active":`Schedule active`,"covers.schedule_removed":`Schedule “{name}” removed from the covers`,"covers.night_position":`Night position`,"covers.night_position_hint":`How far the covers close at night. 0 % = fully closed. A cover's "Fully closed at" applies here too.`,"covers.night_close_elevation":`Sun elevation`,"covers.night_close_elevation_hint":`Sun elevation at which the covers close and open again. 0° = sunset, -6° = dusk, 5° = still light.`,"covers.night_close_offset":`Time offset`,"covers.night_close_offset_hint":`Shifts the time on top of that. +20 = 20 minutes later, negative = earlier.`,"covers.outdoor_min_temp":`Shade only from outdoor`,"covers.outdoor_min_temp_hint":`Colder outside, the covers stay open for the sun: its warmth is welcome then.`,"covers.per_cover_min_short":`Fully closed at`,"covers.per_cover_min_position":`Fully closed at`,"covers.per_cover_min_position_hint":`ThermalAccountant never closes this cover further. For covers that are already fully closed above 0 %.`,"covers.snap_deploy":`Straight to the lowest position`,"covers.snap_deploy_hint":`Goes straight to the lowest position instead of in steps.`,"covers.info.selection_title":`Choosing covers`,"covers.info.selection_body":`Covers from this area or entities from other areas. ThermalAccountant tracks their position and can move them automatically.`,"covers.info.schedule_title":`Schedule`,"covers.info.schedule_body":`A Home Assistant schedule sets when the covers close, e.g. for privacy in the evening. The position attribute in the block says how far. With "Force position" the schedule comes before sun protection and night closing, with "Allow solar protection" ThermalAccountant shades only while the schedule is on.`,"covers.info.solar_title":`Sun protection`,"covers.info.solar_body":`If the sun would heat the room past the target, ThermalAccountant lowers the covers beforehand. The deploy threshold sets how far past. While the room model is still learning, ThermalAccountant uses a cautious default.`,"covers.info.night_title":`Night closing`,"covers.info.night_body":`Closes the covers at sunset and opens them at sunrise. The night position sets how far, e.g. 10 % = almost closed.`,"covers.info.override_title":`Moved by hand`,"covers.info.override_body":`If you move a cover by hand, the automation pauses for the set time.`,"covers.info.priority_title":`What comes first`,"covers.info.priority_body":`Moved by hand > schedule > night closing > sun protection. If none of them applies, the covers stay open.`,"covers.info.entities_title":`Entities in Home Assistant`,"covers.info.entities_body":`ThermalAccountant creates two entities per room: switch.thermalaccountant_{area}_cover_auto switches the cover automation, e.g. in automations, and binary_sensor.thermalaccountant_{area}_cover_paused is on while the automation is paused after a manual move.`,"covers.orientation_group_title":`Facing`,"covers.orientation_hint":`Set the compass direction each cover faces. ThermalAccountant then shades only while the sun is actually on that side of the building. Without a direction, covers react to sunshine in general and may close from sunrise, even on a north window.`,"covers.orientation_none":`Any direction`,"covers.orientation_N":`N`,"covers.orientation_NE":`NE`,"covers.orientation_E":`E`,"covers.orientation_SE":`SE`,"covers.orientation_S":`S`,"covers.orientation_SW":`SW`,"covers.orientation_W":`W`,"covers.orientation_NW":`NW`,"covers.orientation_N_full":`North`,"covers.orientation_NE_full":`Northeast`,"covers.orientation_E_full":`East`,"covers.orientation_SE_full":`Southeast`,"covers.orientation_S_full":`South`,"covers.orientation_SW_full":`Southwest`,"covers.orientation_W_full":`West`,"covers.orientation_NW_full":`Northwest`,"settings.general_title":`General`,"settings.group_by_floor":`Group rooms by floor`,"settings.climate_control_active":`Climate control active`,"settings.climate_control_hint":`Off: ThermalAccountant keeps measuring and learning but sends no commands. The devices stay as they are and keep regulating on their own.`,"settings.learning_title":`Model training`,"settings.learning_hint":`Paused: no new measurements, what was learned stays.`,"settings.learning_room_paused":`room paused`,"settings.learning_rooms_paused":`rooms paused`,"settings.learning_rooms":`Rooms`,"settings.learning_state.ready":`Controls predictively (RHC)`,"settings.learning_state.learning":`Still learning, confidence {confidence}`,"settings.learning_state.no_data":`No measurements yet`,"settings.learning_state.paused":`Learning paused`,"settings.learning_state.waiting":`Waiting for an outdoor temperature`,"settings.learning_state.outdoor":`Outdoor area, does not learn`,"settings.boost_room":`Re-learn {room} faster`,"settings.sensors_title":`Sensors & data sources`,"settings.control_title":`Control`,"settings.outdoor_sensor_label":`Outdoor temperature sensor`,"settings.outdoor_current":`Outside right now: {temp}`,"settings.outdoor_waiting":`Waiting for readings…`,"settings.outdoor_humidity_label":`Outdoor humidity sensor`,"settings.outdoor_humidity_current":`Outside right now: {value}`,"settings.outdoor_cooling_min":`No cooling below`,"settings.outdoor_cooling_min_hint":`If it is colder outside, ThermalAccountant does not cool. A temporary temperature set on the room lifts the limit.`,"settings.outdoor_heating_max":`No heating above`,"settings.outdoor_heating_max_hint":`If it is warmer outside, ThermalAccountant does not heat. A temporary temperature set on the room lifts the limit.`,"settings.saving":`Saving…`,"settings.saved":`Saved`,"settings.error":`Error saving`,"settings.control_mode":`Control mode`,"settings.control_mode_simple":`Simple (on/off)`,"settings.control_mode_rhc":`Predictive (RHC)`,"settings.control_mode_hint":`Predictive: ThermalAccountant plans with the learned room model. While it is still learning, it simply switches on and off. Simple: always just on and off. The model keeps learning anyway, and the covers then use a simpler sun estimate.`,"settings.weather_entity":`Weather forecast`,"settings.weather_entity_hint":`Optional. Gives the outdoor temperature for the next hours and steps in when the outdoor sensor fails.`,"settings.weather_split_toggle":`My weather forecast doesn't include everything`,"settings.weather_split_toggle_hint":`Some weather services leave out data ThermalAccountant needs. Turn this on to assign a separate sensor or weather entity for each value. What you set here overrides the weather forecast above; what you leave empty keeps coming from it.`,"settings.forecast_temp_label":`Temperature forecast`,"settings.current_cloud_label":`Cloud coverage now`,"settings.forecast_cloud_label":`Cloud coverage forecast`,"settings.current_wind_label":`Wind speed now`,"settings.forecast_wind_label":`Wind speed forecast`,"settings.forecast_humidity_label":`Humidity forecast`,"settings.forecast_precipitation_label":`Precipitation forecast`,"settings.weather_split_source_hint":`A weather entity contributes that field from its hourly forecast; a plain sensor holds its current value for the coming hours.`,"settings.weather_split_wind_note":`Wind, humidity and precipitation feed the Weather model level; select Weather as the model complexity to let the model learn their effect.`,"settings.outdoor_unavailable_notify":`Notify when outdoor temperature is unavailable`,"settings.sensor_stale_label":`Sensor staleness timeout`,"settings.sensor_stale_info":`Minutes without a report before a room sensor counts as stale. A stable room silences change-only sensors, so do not set this short; a sensor that agrees with a fresh source stays in charge however quiet it is.`,"settings.sensor_stale_hint":`While nothing reports fresh, comfort keeps running on the newest reading; the thermal model only pauses until it does.`,"settings.temp_readout_avg_label":`Readout smoothing window`,"settings.temp_readout_avg_info":`Minutes of rolling mean behind the temperature shown on cards, the room page and the climate entity. Control decisions and the thermal model keep using the live reading.`,"settings.temp_readout_avg_hint":`0 switches the smoothing off. During a sensor gap the window ages out and the readout falls back to the last raw value until a source reports fresh again.`,"settings.sensor_frozen":`Suspend stuck sensors`,"settings.sensor_frozen_hint":`Default for every room and every sensor group. A source that shows no change through a full window while others in its own group move is a replayed or dead reading - it gets suspended, the next ranked source in that group takes over, and a notification fires. It returns on its own when it moves again. Temperature also checks continuous heating or cooling away from target. Changing this switch sets all rooms and all groups to the new value.`,"settings.sensor_frozen_minutes":`Minutes without change before suspension`,"settings.sensor_frozen_minutes_info":`How long a source must hold its number while other sources in the same group move before it is suspended. Temperature also needs continuous heating or cooling away from target. Freezing exactly on target is equilibrium and never counts.`,"settings.sensor_auto_calibrate":`Automatic calibration`,"settings.sensor_auto_calibrate_hint":`Default for every room and every sensor group: quietly measure instruments against the group's truth and correct them automatically. Changing this switch sets all rooms and all groups to the new value.`,"settings.outdoor_unavailable_notify_hint":`A notification in Home Assistant when no outdoor temperature arrives for 30 minutes, neither from the sensor nor from the weather forecast. Learning already pauses as soon as it is missing.`,"settings.prediction_enabled":`Temperature prediction`,"settings.prediction_enabled_hint":`Shows in the analytics chart how the temperature is likely to go on. Turn it off if the page loads slowly.`,"settings.activity_log_enabled":`Activity log`,"settings.activity_log_enabled_hint":`Keeps the control decisions of the last 24 hours on the Activity tab: mode and target moves, window, presence and protection gates, price shifts. Nothing leaves Home Assistant; switching the log off clears it.`,"vacation.title":`Vacation mode`,"vacation.hint":`Ends by itself on the end date, without one only when you switch it off.`,"vacation.end_date":`End date & time`,"vacation.end_day":`End date`,"vacation.end_time":`Time`,"vacation.setback_temp":`Setback temperature`,"tabs.analytics":`Analytics`,"analytics.select_room":`Select room`,"analytics.temperature":`Temperature`,"analytics.target":`Target`,"analytics.prediction":`Prediction`,"analytics.backtest":`Prediction`,"analytics.backtest_delta":`Difference from the prediction`,"analytics.deviation_idle":`Off after 1 h (idle)`,"analytics.deviation_heat":`Off after 1 h (heating)`,"analytics.deviation_cool":`Off after 1 h (cooling)`,"analytics.deviation_active":`Off after 1 h (heating/cooling)`,"analytics.deviation_collecting":`Still collecting: needs a few hours of data recorded since the update`,"analytics.deviation_warmer":`Room mostly {delta} warmer than calculated`,"analytics.deviation_cooler":`Room mostly {delta} cooler than calculated`,"analytics.device_setpoint":`Device setpoint`,"analytics.outdoor":`Outdoor`,"analytics.model_status":`Model status`,"analytics.confidence":`Confidence`,"analytics.heating_rate":`Heating strength`,"analytics.cooling_rate":`Cooling strength`,"analytics.afterglow":`Afterglow`,"analytics.afterglow_sub":`In this room it fades in about {time}.`,"analytics.afterglow_unmeasured":`Not measured yet: ThermalAccountant measures it after the next heating runs.`,"analytics.solar_gain":`Solar gain (full sun)`,"analytics.solar_gain_sub":`Now {now}, today up to {today}.`,"analytics.aux_src_active":`Per-source model active`,"analytics.occupancy_gain":`Occupancy gain`,"analytics.time_constant":`Time constant`,"analytics.data_points":`Data points`,"analytics.last_learned":`Last learned {time}`,"analytics.control_mode_rhc":`RHC active`,"analytics.control_mode_bangbang":`RHC learning`,"analytics.info.now":`Computed from the learned model for the current room and outdoor temperature and sun, at full power. ThermalAccountant plans with exactly these figures: on a cold day heating takes longer and the room cools faster, so it starts earlier. The values change with the weather, the model keeps learning with every reading.`,"analytics.info.confidence":`How well the model knows the room: enough readings while idle and while heating or cooling, and how accurately it predicts. Around 50 % it usually still lacks heating or cooling runs. Predictive control starts once enough runs are measured and the prediction is within ±{threshold}, which can be below 80 %.`,"analytics.info.deviation":`How far off the model was after one hour in the selected range. For every reading ThermalAccountant runs the model one hour forward from the reading an hour before, with what really happened in between (heating or cooling, outdoor temperature, sun, open windows), and compares it with the reading. It uses today's model, so after a change to the room older days count against it. The smaller the value, the better ThermalAccountant can time pre-heating and switching off. The dashed grey line in the chart shows the same hour by hour.`,"analytics.summary":`This period`,"analytics.comfort_within":`on target`,"analytics.comfort_below":`Too cold`,"analytics.comfort_above":`Too warm`,"analytics.comfort_pending":`Time on target appears once ThermalAccountant has recorded targets for this room.`,"analytics.run":`{count} run`,"analytics.runs":`{count} runs`,"analytics.history_chart":`History`,"analytics.panel_outdoor":`Outdoor temperature`,"analytics.humidity":`Humidity`,"analytics.target_band":`Target range`,"analytics.humidity_very_dry":`very dry`,"analytics.humidity_dry":`dry`,"analytics.humidity_humid":`humid`,"analytics.humidity_very_humid":`very humid`,"analytics.rhythm":`Daily rhythm`,"analytics.rhythm_activity":`Running`,"analytics.rhythm_comfort":`On target`,"analytics.rhythm_hint":`Click a date or a cell to show that day above, point at a cell to see the hour.`,"analytics.rhythm_no_values":`No readings in this hour`,"analytics.rhythm_hint_touch":`Tap a date to show that day above, a cell to see the hour.`,"analytics.heat_loss":`Heat loss`,"analytics.heat_loss_sub":`At {delta} difference to outside.`,"analytics.info.summary":`On target means the room was at most {tolerance} below its heating target or above its cooling target. A room that only heats can only be too cold, one that only cools only too warm. Times with an open window do not count. Runs come from one reading every 3 to 5 minutes, so very short runs can be missing. After a heating run the room often keeps warming for a while: "then avg." is how far it went past the target the run heated for within the hour after it. A pre-heat run counts against the coming target (cooling likewise below the target).`,"analytics.info.heat_loss":`How fast the room cools down without heating at the difference to outside shown above (twice that difference means twice as fast). The lower, the better insulated. To judge a renovation, compare the value before and after. Learned from the room's own behavior; per hour rather than in watts because the model does not know the size of the room.`,"analytics.info.time_constant":`In this time the room, without heating, covers almost two thirds of the way to the outdoor temperature. Longer means better insulated.`,"analytics.info.heating_rate":`How fast the heating warms the room at full power, in degrees per hour. ThermalAccountant uses it to work out when to start heating.`,"analytics.info.cooling_rate":`How fast the AC cools the whole room, walls and furniture included, at full power. The model handles separately that the air at the sensor drops faster at first and springs back after the stop.`,"analytics.info.afterglow":`How much warmer a 10-minute heating run still makes the room after it stops, because the radiators have stored heat, and how long that takes to fade. ThermalAccountant measures this after every run and stops heating earlier to match. If it is large, the room heats in shorter steps so it does not overshoot.`,"analytics.info.solar_gain":`How fast the sun warms the room on a clear summer noon. What arrives right now and at most today is shown below; in winter it is often a quarter. ThermalAccountant heats less when sun is coming. The tile appears once the model has seen sun.`,"analytics.info.occupancy_gain":`How much warmer the room gets per hour while a sensor reports it occupied (people, devices). Learned from the occupied times; until then a dash shows here.`,"analytics.info.data_points":`Readings the model has learned from. About one is added every 3 minutes.`,"analytics.no_data":`No data yet`,"settings.reset_title":`Reset model`,"settings.orphans_title":`Rooms without area`,"settings.intro.orphans":`Rooms whose Home Assistant area was deleted. ThermalAccountant no longer controls them but keeps their settings and what they learned.`,"settings.orphans_delete":`Delete room`,"settings.orphans_deleting":`Deleting…`,"settings.orphans_delete_confirm":`Delete "{name}" with its settings and learned data?`,"settings.reset_all_label":`All rooms`,"settings.reset_all_hint":`Deletes the model and history of every room.`,"settings.reset_all_btn":`Reset all`,"settings.reset_all_confirm":`Delete the model and history of every room? All rooms then learn from scratch.`,"settings.reset_room_label":`One room`,"settings.reset_room_hint":`Deletes the model and history of one room.`,"settings.reset_room_confirm":`Delete this room's model and history? It then learns from scratch.`,"settings.reset_room_confirm_history":`Delete the history of this outdoor area?`,"settings.reset_room_confirm_no_model":`Delete this room's history? Without a temperature sensor or device it learns no model.`,"settings.reset_room_select":`Select room`,"settings.reset_btn":`Reset`,"settings.reset_no_rooms":`No rooms yet.`,"settings.boost_title":`Re-learn faster`,"settings.boost_hint":`After a change to the room (new radiator, AC, insulation), pick the graduation cap icon next to the room. New measurements then count more, and the model usually takes on the change with the next heating or cooling runs instead of after about a day. Start from scratch:`,"settings.boost_confirm":`New measurements count more until the next heating or cooling runs are measured. This cannot be undone.`,"learning.boost_active":`Re-learning faster, about {time} left`,"learning.boost_info":`After "Re-learn faster" new measurements count more for a while, so the model picks up a change in the room sooner. It fades by itself. The time left is an estimate, it only runs while the room learns (window closed, outdoor temperature known).`,"analytics.range_1d":`Today`,"analytics.range_2d":`2 days`,"analytics.range_7d":`Week`,"analytics.range_30d":`Month`,"analytics.export":`Measurements`,"analytics.heating_period":`Heating`,"analytics.cooling_period":`Cooling`,"analytics.blind_position":`Cover position`,"analytics.window_open_period":`Window open`,"analytics.chart_info_title":`How to read this chart`,"analytics.copy_diagnostics":`Diagnostics`,"analytics.export_download":`Download file`,"analytics.export_clipboard":`Copy to clipboard`,"analytics.chart_info_body":`**Lines:** The solid line is the measured room temperature, the green dashed line the target in force. Where something other than the schedule set it, it changes color: pink for a temporary temperature, gray-blue when nobody was home, on vacation or the room was empty, brown for mold protection; the tooltip names the reason. Right of the now line: target and prediction (dotted) for the next 3 hours, using the weather forecast if one is set up. The dashed grey line shows what the model calculates for each moment from the reading one hour before and what really happened since: where it runs far from the measured line, the model does not know the room well yet.

**Target range:** The figures above count the pale green band as on target: from {tolerance} below the heating target up to {tolerance} above the cooling target (heat only: everything from the heating side up, cool only: everything from the cooling side down). Below it is tinted pale blue (too cold), above it pale red (too warm).

**Strip and areas:** The strip along the bottom shows when the room heated (orange) or cooled (blue), a gray area an open window.

**Below:** Outdoor temperature; humidity with a green band for 40–60 % (line yellow at 30–40 and 60–70 %, red beyond; too dry irritates the airways, too humid favors mold on cold walls); electricity price in the source's unit when the room follows the price: green cheap, gray normal, red expensive.`,"presence.title":`Presence`,"presence.hint_detail":`In each room you can pick which persons count there.`,"presence.add_entity":`Add person`,"room.section.presence":`Presence`,"presence.room_help_header":`How does per-room presence work?`,"presence.room_help_body":`The room goes to eco or switches its devices off, depending on the setting, when none of the chosen people is home. Without a choice everyone counts.`,"presence.state_home":`Home`,"presence.state_away":`Away`,"presence.room_none_assigned":`Everyone counts: eco when nobody is home`,"presence.room_none_assigned_off":`Everyone counts: devices off when nobody is home`,"presence.missing_entity_hint":`This entity no longer exists in Home Assistant. Remove it to clear it from this room.`,"presence.ignore_toggle":`Ignore presence`,"presence.help_ignore_title":`What does "Ignore presence" do?`,"presence.help_ignore_body":`The room always follows its schedule, even when nobody is home. For example a guest room or a room with pets.`,"presence.tile_ignored":`Never switches to eco because nobody is home`,"presence.away_action_label":`When nobody is home`,"presence.away_action_eco":`Use eco temperature`,"presence.away_action_off":`Turn off devices`,"presence.clears_override_label":`Absence pauses a temporary temperature`,"presence.clears_override_hint":`When nobody is home, a temporary temperature pauses and the room follows the away rule. When someone comes back, it applies again until it runs out.`,"presence.room_disabled":`Presence is off in the settings. What you set here only takes effect once it is on there.`,"presence.room_no_persons":`No person is set up in the settings yet. Until then no room goes to eco or off because nobody is home.`,"presence.room_inactive":`Presence has no effect`,"presence.open_settings":`Presence in the settings`,"presence.ignore_sub":`Room always follows its schedule`,"presence.ignore_info":`The room never goes to eco or off because nobody is home. For example a guest room or a room that should always stay warm.`,"presence.room_persons":`People for this room`,"presence.persons_info":`When none of these people is home, the away rule applies to the room (eco or off). Without a choice everyone from the settings counts.`,"presence.others":`More people from the settings`,"presence.only_some":`Only let certain people count`,"presence.only_this":`Count only this person`,"card.presence_away":`Away`,"valve_protection.title":`Valve protection`,"valve_protection.hint":`Applies to every thermostat unless a device is excluded.`,"valve_protection.interval_label":`Move after`,"valve_protection.interval_suffix":`days`,"valve_protection.interval_hint":`How many days a valve may stand still before ThermalAccountant moves it briefly (1–90).`,"compressor.title":`Compressor protection`,"compressor.no_groups":`No group yet.`,"compressor.add_group":`Add compressor group`,"compressor.group_name":`Group name`,"compressor.members":`Indoor units`,"compressor.members_hint":`All devices on this outdoor unit or boiler: indoor units, thermostats, fan coils.`,"compressor.draft_no_members":`Saved once it has an indoor unit.`,"compressor.min_run":`Minimum run time`,"compressor.min_run_hint":`The compressor runs at least this long after it starts.`,"compressor.min_run_suffix":`min`,"compressor.min_off":`Minimum off time`,"compressor.min_off_hint":`The compressor stays off at least this long after it stops.`,"compressor.min_off_suffix":`min`,"compressor.delete":`Delete group`,"compressor.delete_confirm":`Delete compressor group "{name}"?`,"compressor.master_entity":`Main device`,"compressor.master_entity_hint":`The device that supplies the group, e.g. a gas boiler, the outdoor unit of a heat pump or the main switch of a ducted system. ThermalAccountant switches it on as soon as a room wants to heat or cool, and off when all rooms are idle. Leave empty if you only need the script or the short-cycle protection.`,"compressor.conflict_resolution":`When rooms want opposite things`,"compressor.conflict_resolution_hint":`What applies when one room wants to heat and another wants to cool at the same time. Heating first is the safe choice against frost. Majority: a tie heats. By outdoor temperature: above "No heating above" from the settings it cools, below it heats.`,"compressor.conflict_heating_priority":`Heating first`,"compressor.conflict_cooling_priority":`Cooling first`,"compressor.conflict_majority":`Majority`,"compressor.conflict_outdoor_temp":`Based on outdoor temperature`,"compressor.action_script":`Script`,"compressor.action_script_hint":`A script that runs on every change between heating, cooling and idle, with or without a main device. For example to cancel a Vaillant Quick Veto or switch a relay. It gets the variables action (heat/cool/idle), master_entity, members and active_members.`,"compressor.enforce_uniform_mode":`All in the same mode`,"compressor.enforce_uniform_mode_hint":`All devices in the group heat, or all cool. A room that wants the opposite waits meanwhile. For heat pumps that start by themselves but need all indoor units in the same mode.`,"coil_dry.title":`Evaporator drying`,"coil_dry.hint":`Applies to every AC unless set otherwise on the device.`,"coil_dry.duration_label":`Drying time`,"coil_dry.duration_suffix":`min`,"coil_dry.duration_hint":`How long the fan keeps running (1–60 min). At a low fan speed about twice as long as at a high one.`,"coil_dry.min_cooling_label":`Minimum cooling time`,"coil_dry.min_cooling_suffix":`min`,"coil_dry.min_cooling_hint":`Only dry once the AC has cooled this long. Short cooling runs are added up (1–240 min).`,"coil_dry.mode_label":`Drying mode`,"coil_dry.mode_fan_only":`Fan only`,"coil_dry.mode_dry":`Dehumidify`,"coil_dry.mode_dry_warning":`When dehumidifying the compressor keeps running and cools the fins down again, which works against drying. Only pick this if your device's dry mode mainly runs the fan.`,"coil_dry.fan_mode_label":`Fan speed while drying`,"coil_dry.fan_mode_keep":`Keep current speed`,"coil_dry.fan_mode_hint":`Higher dries faster but is louder. If the device does not know the speed, it keeps its current one.`,"coil_dry.drain_label":`Drain time`,"coil_dry.drain_suffix":`min`,"coil_dry.drain_hint":`The AC stays off first so the condensate can drain, then the fan starts (0–15 min). Less moisture is blown back into the room.`,"mold.title":`Mold protection`,"mold.detection":`Mold detection`,"mold.detection_desc":`Shows the mold risk in the room and reports it (recipients under Notifications).`,"mold.threshold":`Humidity from`,"mold.threshold_hint":`Warns when the room humidity stays above this. Apart from that, ThermalAccountant warns when the coldest spot of the wall gets too damp.`,"mold.insulation":`Wall insulation`,"mold.insulation_hint":`Used to estimate how cold the coldest spot of your exterior walls gets (corners, window reveals). Well insulated means new or renovated. If unsure, keep Standard. Needs an outdoor temperature.`,"mold.insulation_poor":`Uninsulated old building`,"mold.insulation_standard":`Standard`,"mold.insulation_good":`Well insulated`,"mold.sustained":`Warn after`,"mold.sustained_hint":`How long the risk has to last before ThermalAccountant warns.`,"mold.prevention":`Mold prevention`,"mold.prevention_desc":`Raises the heating target while there is a mold risk. Only in rooms that can heat.`,"mold.intensity":`Intensity`,"mold.intensity_light":`Light (+{delta}\xA0{unit})`,"mold.intensity_medium":`Medium (+{delta}\xA0{unit})`,"mold.intensity_strong":`Strong (+{delta}\xA0{unit})`,"mold.intensity_hint":`Warmer air makes cold spots on the wall drier. The stronger, the more heating energy. Light is usually enough.`,"card.mold_warning":`Mold risk`,"card.mold_critical":`Mold danger`,"card.mold_prevention":`Mold prevention +{delta}`,"room.mold_surface_rh":`Est. surface humidity: {value}`,"room.mold_surface_temp":`wall {value}`,"settings.intro.general":`Master switch for climate control.`,"settings.intro.sensors":`Outdoor temperature, outdoor humidity and weather forecast.`,"settings.intro.control":`How ThermalAccountant controls, and when it does not heat or cool because of the outdoor temperature.`,"settings.intro.presence":`When nobody is home, rooms go to eco or off.`,"settings.intro.vacation":`Lowers all rooms to one fixed temperature while you are away.`,"settings.intro.valve":`Moves thermostat valves that have not moved for a long time, so they do not get stuck.`,"settings.intro.compressor":`For indoor units on a shared outdoor unit or boiler: a minimum run and off time prevent constant on and off.`,"settings.intro.mold":`Warns of mold risk and can heat against it.`,"settings.intro.notifications":`Who gets a message when there is a mold risk.`,"settings.intro.learning":`How far each room's model is, pause learning and re-learn faster after changes.`,"settings.model_title":`Model complexity`,"settings.intro.model":`Which channels the thermal models learn and which of them serve.`,"settings.model_ceiling":`Model complexity`,"settings.model_level_1":`Core`,"settings.model_level_2":`Standard`,"settings.model_level_3":`Full`,"settings.model_level_3_src":`Full per-source`,"settings.model_level_4":`Structure`,"settings.model_level_5":`Response`,"settings.model_level_6":`Joint house`,"settings.model_level_7":`Weather`,"settings.model_ceiling_hint_1":`Core: every room models heat loss and the heater rates only. Sun, occupancy and ancillary heat stay folded into the loss rate.`,"settings.model_ceiling_hint_2":`Standard: rooms also learn the sun, occupancy and the AC's air lag. No ancillary heat channels.`,"settings.model_ceiling_hint_3":`Full: rooms additionally learn ancillary heat sources (the aggregate model, plus a per-device one where two to four sources are declared).`,"settings.model_ceiling_hint_4":`Structure: rooms also learn heat exchange through interior boundaries toward neighboring rooms and hallways.`,"settings.model_ceiling_hint_5":`Response: heat pumps lose capacity in extreme outdoor temperatures, and fresh runs settle into the room's mass before the air shows the full drive.`,"settings.model_ceiling_hint_6":`Joint house: boundary exchange is solved once per shared opening from both rooms' evidence, and serves only where it predicts better than the independent values.`,"settings.model_ceiling_hint_7":`Weather: rooms also learn how wind, humidity and rain or snow change envelope loss. Channels that add only noise collapse to zero; snow insulation and rain or melt temperature interactions are checked on their own even when the main effect is weak.`,"settings.model_auto_hint":`Each room serves the simplest model that predicts within one percent of its best. Every model keeps training, so switching levels loses nothing and flips back without a relearn.`,"settings.model_room":`Room`,"settings.model_serves":`Serving`,"settings.model_serving":`serving`,"settings.model_best":`best fit`,"settings.model_override":`Ceiling`,"settings.model_override_auto":`Global setting`,"settings.model_override_saved":`Complexity ceiling saved`,"settings.model_level":`Model`,"settings.model_channels":`Structure and channels`,"settings.model_mae":`Error`,"settings.model_r2":`Explained`,"settings.model_samples":`Samples`,"settings.model_loading":`Loading the ladder comparison…`,"settings.model_none":`No room has learned a model yet. The comparison fills in as rooms collect data.`,"settings.model_refresh":`Refresh`,"settings.model_status_serving":`serving`,"settings.model_status_trained":`trained`,"settings.model_status_warming":`learning`,"settings.model_status_capped":`capped`,"settings.model_status_not_built":`off`,"settings.intro.reset":`Deletes what was learned and the history. The room learns from scratch.`,"notifications.title":`Notifications`,"notifications.enabled":`Send notifications`,"notifications.enabled_hint":`Off: no mold messages, neither to the phone nor to the sidebar.`,"notifications.desc":`Without recipients the message appears in the Home Assistant sidebar.`,"notifications.recipients":`Recipients`,"notifications.add_target_label":`Add recipient`,"notifications.add_target_hint":`If your phone is not in the list, type its service by hand, e.g. notify.mobile_app_your_phone.`,"notifications.mold_off":`Mold detection is off, so ThermalAccountant reports nothing.`,"notifications.mold_off_prevention":`Mold detection is off. Messages only come when ThermalAccountant heats to prevent mold.`,"notifications.target_unnamed":`Unnamed device`,"notifications.target_person":`Person`,"notifications.target_when_always":`Always send`,"notifications.target_when_home":`Only when home`,"notifications.target_when_label":`When to send to {name}`,"notifications.target_person_missing":`Without a person the message is always sent.`,"notifications.cooldown":`Pause between messages`,"notifications.cooldown_hint":`Per room.`,"notifications.mold_prevention_notify":`Report when ThermalAccountant heats to prevent mold`,"notifications.mold_prevention_notify_hint":`A message as soon as the heating target is raised against mold.`,"room.section.heat_source":`Heat source`,"heat_source.toggle":`Choose heat source`,"heat_source.toggle_hint":`ThermalAccountant heats either with the radiators or with the AC, depending on the outdoor temperature. Far below the target both heat.`,"heat_source.primary_delta":`Gap to target`,"heat_source.primary_delta_hint":`Without an outdoor temperature, the radiators heat from this gap on, below it the AC. From twice this gap plus 0.3 K both heat, until the gap drops below this value again.`,"heat_source.outdoor_threshold":`AC above outdoor`,"heat_source.outdoor_threshold_hint":`Warmer outside, the AC heats; colder, the radiators.`,"heat_source.ac_min_outdoor":`AC never heats below`,"heat_source.ac_min_outdoor_hint":`Below this outdoor temperature only the radiators heat, to protect the device.`,"heat_source.summary_disabled":`Off: radiators and AC heat together`,"heat_source.summary_disabled_heat_only":`Off: only the radiators heat`,"heat_source.rule_outdoor":`AC above {temp} outside, else radiators`,"heat_source.rule_gap":`Radiators from {delta} below target, else AC`,"heat_source.both_from":`Both heat from {delta} below the target`,"heat_source.group_rules":`Which source heats`,"heat_source.help_title":`How ThermalAccountant picks the source`,"heat_source.help_body":`Only in rooms with a room sensor, a thermostat and an AC, and only while heating. With an outdoor temperature it alone decides: above the switch point the AC heats, below it the radiators. Without one, the radiators heat from the set gap to the target, the AC below it. From twice the gap plus 0.3 K both heat until the gap drops below the set value. Below the minimum outdoor temperature the AC never heats. With the price option, expensive power means radiators and cheap power the AC; at a normal price the rules above apply.`,"devices.type_info":`Thermostat for radiator valves and underfloor heating, AC for anything that cools or heats with air. This decides how ThermalAccountant drives the device.`,"devices.managed_note":`Without a room sensor every device regulates with its own sensor. Setpoint mode and valve control need a temperature sensor in the room.`,"devices.setpoint_mode_info":`Proportional: ThermalAccountant moves the device's setpoint and so controls how hard it heats or cools. Direct: the device gets the room's target temperature and regulates on its own.`,"devices.setpoint_offset_info":`Added to the room target before it goes to the device. If the device reads 2 degrees colder than your room sensor, enter -2.`,"devices.idle_info_trv":`What the thermostat gets when the room needs no heat. "Low setpoint" keeps it at its minimum instead of off, for wireless thermostats that fall asleep when off and then miss commands.`,"devices.idle_info_ac":`"Turn off" switches the device off. "Fan only" keeps the fan running. "Setback" leaves it on and moves the setpoint {delta} away from the room target, e.g. for multi-split systems.`,"devices.idle_fan_mode_info":`Fan speed while the idle device only runs its fan.`,"devices.setback_auto_off_info":`Switches the device off when it had nothing to do for an hour and ThermalAccountant does not need it in the next hour either. Only works once the room model has learned and controls predictively.`,"devices.group_valve":`Valve`,"devices.valve_direct_info":`ThermalAccountant sets the valve opening itself, e.g. to 30 %, instead of opening the valve fully. That is quieter and more even. Off: the thermostat controls the valve again.`,"devices.valve_opening_info":`The number entity Home Assistant uses to set the valve opening, e.g. valve_opening_degree. Leave it empty to hand the valve back to the thermostat.`,"devices.valve_closing_info":`The number entity for the closing degree, e.g. valve_closing_degree. It holds the valve at the set opening, whatever the thermostat wants. Filled in when it is named like the opening.`,"devices.valve_idle_opening_info":`The valve opening while the thermostat is not heating, e.g. idle_valve_position in Zigbee2MQTT.`,"devices.valve_closing_mode_info":`Most thermostats have a closing degree, e.g. the SONOFF TRVZB. The SONOFF TRV-ZBT has an idle opening instead. Pick the wrong one and its valve stays open when the room needs no heat.`,"devices.valve_protection_exclude":`Exclude from valve protection`,"devices.valve_protection_exclude_info":`Valve protection then leaves this valve alone. Useful for entities without a real valve, e.g. a virtual boiler.`,"devices.group_specs":`Nameplate specifications`,"devices.specs_hint":`Optional. Models the unit's efficiency (COP) and low-temperature capacity for price-aware planning. Blank fields keep the generic model.`,"devices.seer2":`SEER2`,"devices.seer":`SEER`,"devices.btu_heating":`Exterior compressor heating capacity`,"devices.btu_cooling":`Exterior compressor cooling capacity`,"devices.btu_head":`Head-unit capacity`,"devices.specs_head_unit":`Head unit`,"devices.specs_exterior_unit":`Exterior compressor`,"devices.shared_compressor_note":`Shared outdoor unit: these specs belong to {group} and apply to all its head units. Editing here updates every unit on it.`,"devices.low_temp_btu":`Heating at low-temp point`,"devices.low_temp_point":`Low-temp rating point`,"devices.min_operating_temp":`Min. operating temp`,"devices.inverter_type":`Compressor type`,"devices.inverter_type_unknown":`Not specified`,"devices.inverter_type_inverter":`Inverter`,"devices.inverter_type_fixed_speed":`Fixed speed`,"devices.inverter_type_dual_stage":`Dual-stage`,"devices.fuel_type":`Fuel type`,"devices.fuel_unknown":`Not specified`,"devices.fuel_electric":`Electric`,"devices.fuel_gas":`Gas`,"devices.fuel_oil":`Oil`,"devices.fuel_propane":`Propane`,"devices.heat_fuel":`Heating fuel`,"devices.heat_fuel_aux":`Aux heating fuel`,"devices.cool_fuel":`Cooling fuel`,"devices.fuel_heat_pump":`Heat pump`,"devices.fuel_heat_pump_ac":`Heat pump / AC`,"devices.fuel_resistance":`Resistance`,"devices.cool_eta_pct":`Cooling efficiency %`,"devices.heat_active":`Active for pricing`,"devices.heat_aux_active":`Aux active for pricing`,"devices.cool_active":`Active for pricing`,"devices.afue_95":`95%`,"devices.afue_90":`90%`,"devices.afue_85":`85%`,"devices.afue_80":`80%`,"devices.afue_75":`75%`,"devices.afue_70":`70%`,"devices.afue_65":`65%`,"devices.afue_60":`60%`,"devices.afue_55":`55%`,"devices.afue_50":`50%`,"devices.electric_heat_pump":`Heat pump (heat exchange)`,"devices.electric_resistance":`Resistance (eta = 1)`,"devices.fuel_dual":`Dual fuel (gas heat, electric cool)`,"devices.electric_unknown":`Not specified`,"devices.electric_type":`Electric heat type`,"devices.afue_pct":`AFUE`,"devices.burner_stages":`Burner stages`,"devices.burner_unknown":`Not specified`,"devices.burner_single":`Single-stage`,"devices.burner_two":`Two-stage`,"devices.burner_modulating":`Modulating`,"devices.group_coil_dry":`Evaporator drying`,"devices.coil_dry_info":`After cooling the fan keeps running for a while without cooling, so the evaporator dries and does not smell musty. "As global" follows Settings › Evaporator drying.`,"devices.coil_dry_inherit_on":`As global (on)`,"devices.coil_dry_inherit_off":`As global (off)`,"devices.coil_dry_minutes_info":`How long the device runs its fan after cooling.`,"devices.coil_dry_mode_info":`"Fan only" almost always fits. Pick "Dehumidify" only if the device's dry mode mainly runs the fan, else the compressor cools the fins down again.`,"devices.coil_dry_fan_mode_info":`Fan speed while drying. "Keep current speed" leaves the fan as it is.`,"devices.heating_system_type_scope":`Applies to all thermostats in this room.`,"roomcard.name":`ThermalAccountant room`,"roomcard.description":`Room status, quick choice for a temporary temperature, mode and comfort/eco values.`,"roomcard.no_area":`Choose a room in the card settings.`,"roomcard.loading":`Loading…`,"roomcard.unknown_room":`This room has no devices set up in ThermalAccountant.`,"roomcard.open_room":`Open in ThermalAccountant`,"roomcard.mode":`Mode`,"roomcard.temperatures":`Temperatures`,"roomcard.lower":`Lower {name}`,"roomcard.raise":`Raise {name}`,"roomcard.error_save":`Saving failed`,"roomcard.editor.area":`Room`,"roomcard.editor.hide_override":`Hide “Change the temperature for a while”`,"roomcard.editor.hide_mode":`Hide mode (auto, heat only, cool only)`,"roomcard.editor.hide_climate_control":`Hide climate control switch`,"roomcard.editor.hide_temperatures":`Hide comfort and eco temperatures`,"roomcard.paused":`paused`,"roomcard.editor.compact":`Compact layout`,"analytics.comfort_on_target":`On target`,"analytics.rhythm_show_day":`Show day`,"analytics.miss_deviation":`when off target: {value} on average`,"analytics.reason_group.override":`Target: temporary`,"analytics.reason_group.absence":`Target: away`,"analytics.reason_group.mold":`Target: mold protection`,"analytics.reason.override":`temporary change`,"analytics.reason.vacation":`vacation`,"analytics.reason.away":`nobody home`,"analytics.reason.vacant":`room empty`,"analytics.reason.mold":`mold protection`,"analytics.zoom_hint":`Drag across the chart to zoom, Ctrl + scroll to zoom in steps, Shift + scroll to move.`,"analytics.zoom_hint_touch":`Pinch to zoom, then move with one finger.`,"analytics.overshoot_heat":`then avg. {value} over target, at most {max}`,"analytics.overshoot_cool":`then avg. {value} under target, at most {max}`,"settings.price_waiting":`Reading the price source…`,"settings.price_unreadable":`The price source has no usable value right now. Rooms keep their schedule until it does.`,"settings.price_level_cheap":`cheap`,"settings.price_level_normal":`normal`,"settings.price_level_expensive":`expensive`,"settings.price_level_unknown":`not ranked yet`,"settings.price_now":`Now: {level}`,"settings.price_kind_forecast":`forecast for the next {hours} h`,"settings.price_kind_switch":`switch: on means cheap`,"settings.price_kind_history":`no forecast, ranked against the last {hours} h`,"settings.price_kind_history_learning":`no forecast, collecting prices ({hours} of {needed} h)`,"schedule.price_shift_label":`Follow the electricity price`,"schedule.price_shift_hint":`When electricity is cheap the target may rise a little, when it is expensive it may drop a little (cooling the other way round). This only helps if the room heats or cools with electricity (heat pump, AC, electric heater); with a gas or oil boiler it does nothing.`,"schedule.price_shift_off":`Off`,"heat_source.price_aware":`Follow the electricity price`,"heat_source.price_aware_hint":`Only useful when the radiators run on gas, oil or district heat: expensive power, the radiators heat; cheap power, the AC. On a cold day (below “AC above outdoor”) the AC then only takes gaps smaller than “Gap to target”; a larger one, such as heating up for the next comfort period, stays with the radiators. At a normal price the outdoor rule still decides. Far below the target both heat.`,"heat_source.price_aware_summary":`By electricity price`,"analytics.price":`Electricity price`,"analytics.price_heating":`Heating by price`,"analytics.price_cooling":`Cooling by price`,"analytics.price_shifted":`Target moved by the price for {value}`,"analytics.reason.price":`electricity price`,"activity.disabled":`The activity log is off. Switch it on under Settings → Control to see the decisions ThermalAccountant makes.`,"activity.empty":`No decisions logged in the last 24 hours.`,"activity.rooms_label":`Rooms`,"activity.kinds_label":`Event type`,"activity.all_rooms":`All rooms`,"activity.all_kinds":`Everything`,"activity.reason.schedule":`schedule`,"activity.kind.mode":`Mode`,"activity.kind.target":`Target`,"activity.kind.setpoint":`Device setpoint`,"activity.kind.reason":`Reason`,"activity.kind.window":`Window`,"activity.kind.rhc":`Optimizer`,"activity.kind.compressor":`Compressor`,"activity.kind.coil_dry":`Coil drying`,"activity.kind.price":`Price`,"activity.kind.presence":`Presence`,"activity.kind.override":`Temporary change`,"activity.kind.mold":`Mold`,"hero.price_charging":`Electricity cheap: target {value} to store heat`,"hero.price_coasting":`Electricity expensive: target {value} to save`,"hero.price_precooling":`Electricity cheap: target {value} to pre-cool`,"hero.control_off":`Climate control off`,"hero.price_mode_hold":`Price rule: {mode}`,"hero.price_mode_hold_detail":`The room waits in this mode until the rule window ends`,"card.state.heating":`Heating`,"card.state.cooling":`Cooling`,"card.state.paused":`Paused`,"card.state.off":`Off`,"card.hint.not_controlled":`Not controlled`,"card.hint.manual_hold":`In use — left as set on the device`,"card.hint.override_until":`{type} until {time}`,"card.hint.override_permanent":`{type} · permanent`,"card.hint.override_paused":`{type} paused while away`,"card.hint.vacant":`Room empty`,"card.hint.price_cheap":`Power cheap {delta}`,"card.hint.price_expensive":`Power expensive {delta}`,"card.hint.preheat":`Heating ahead for {temp} from {time}`,"card.hint.precool":`Cooling ahead for {temp} from {time}`,"card.hint.setback":`Setback, stays on`,"card.hint.setback_until":`Setback, off in {time} without demand`,"hero.setback_info":`The room needs no heating or cooling right now. Devices with the idle action "Setback" stay on in their mode with a lowered setpoint, so they can pick up again quickly. With "Turn off after an hour without demand" they switch off once the hour is over and ThermalAccountant does not need them in the next hour either.`,"card.control_off_global":`Climate control is off for all rooms`,"card.control_off_room":`Climate control is off for this room`,"card.measure_only":`Measuring only, no control`,"card.no_climate_hint":`Assign a thermostat or AC to this area in Home Assistant`,"card.not_set_up":`Not set up yet`,"card.set_up":`Set up`,"card.quick.schedule":`Schedule`,"card.quick.normal":`Normal`,"card.quick_label":`Quick choice for {name}`,"card.range_recent":`Last 6 h: {min} – {max}`,"panel.all_hidden":`All rooms are hidden.`,"panel.edit_rooms":`Arrange rooms`,"panel.edit.close":`Stop arranging`,"panel.edit.done":`Done`,"panel.edit.intro_wide":`Drag a card by the bar at its top, or select the bar and move it with the arrow keys. The eye hides a room.`,"panel.edit.intro_narrow":`Drag a room by its handle or move it through the menu. The eye hides a room.`,"panel.edit.hidden_count":`{count} hidden right now.`,"panel.edit.hidden":`Hidden`,"panel.edit.hide_room":`Hide {name}`,"panel.edit.show_room":`Show {name}`,"panel.edit.more":`More actions for {name}`,"panel.edit.move_earlier":`Move earlier`,"panel.edit.move_later":`Move later`,"panel.edit.open_room":`Open room`,"panel.edit.move_handle":`Move {name}: drag, or use the arrow keys`,"panel.edit.moved":`{name}: position {position} of {total}`,"panel.edit.footer":`Floors and area names come from Home Assistant; a display name set in the room only applies in ThermalAccountant.`,"panel.pill.label":`House summary`,"panel.pill.rooms":`Rooms`,"panel.pill.heating":`Heating`,"panel.pill.cooling":`Cooling`,"panel.pill.outdoor":`Outside`,"panel.pill.price":`Electricity`,"panel.pill.vacation_until":`Vacation until {date}`,"panel.pill.away":`Everyone away`,"panel.pill.mold":`Mold risk`,"detail.analytics":`Analytics`,"detail.analytics_sub":`How well the room held its target and what the model learned`,"detail.analytics_sub_outdoor":`Temperature history`,"detail.cancel":`Cancel`,"detail.control.on":`ThermalAccountant controls this room`,"detail.control.off":`Off: the devices keep their settings, ThermalAccountant only watches`,"detail.covers.add":`Add covers`,"detail.delete":`Remove room from ThermalAccountant`,"detail.delete_sub":`Settings, history and the learned model are deleted`,"detail.delete_title":`Remove room?`,"detail.delete_body":`ThermalAccountant stops controlling "{name}". Its settings, history and learned thermal model are deleted. The devices stay in Home Assistant.`,"detail.delete_confirm":`Remove`,"detail.delete_error":`The room could not be removed`,"detail.devices.add":`Add device`,"detail.devices.none_hint":`Without a device ThermalAccountant only measures here (temperature, humidity, mold risk). Add a thermostat or air conditioner to control the room.`,"detail.devices.count":`{count} devices`,"detail.devices.count_one":`1 device`,"detail.devices.unavailable":`Unavailable`,"detail.devices.in_room":`In this room`,"detail.devices.in_area":`Found in this area`,"detail.devices.add_suggestion":`Add to room`,"detail.devices.back":`All devices`,"detail.devices.mode":`Mode: {mode}`,"detail.devices.remove":`Remove from room`,"detail.devices.remove_confirm":`Remove {name} from the room? Its settings here will be lost.`,"detail.devices.remove_action":`Remove`,"detail.hero.device_setpoint":`Device at {value}`,"detail.hero.humidity":`{value} humidity`,"detail.hero.last_hours":`last 6 h`,"detail.hero.outdoor":`{value} outside`,"detail.more_info":`Details`,"detail.on":`On`,"detail.off":`Off`,"detail.open_room":`Open room`,"detail.override.label":`Change the temperature for a while`,"detail.override.duration":`For how long?`,"detail.override.control_off":`Climate control is off, ThermalAccountant is not setting the devices.`,"detail.override.until_change":`Until {time}`,"detail.override.apply":`Apply`,"detail.presence.global":`Everyone in the household`,"detail.reason.no_schedule":`No schedule`,"detail.reason.nobody_home":`Nobody home, eco`,"detail.reason.nobody_home_off":`Nobody home, devices off`,"detail.reason.permanent":`Until you end it`,"detail.reason.phase_until":`{phase} until {time}`,"detail.reason.until":`Until {time}`,"detail.reason.until_left":`Until {time} · {left} left`,"detail.rename":`Change display name`,"detail.rename_done":`Save name`,"detail.schedule.add":`Add schedule`,"detail.schedule.comfort_sub":`While the schedule is on`,"detail.schedule.comfort_sub_always":`Always, there is no schedule`,"detail.schedule.comfort_sub_home":`While someone is home`,"detail.schedule.eco_sub":`When {when}`,"detail.schedule.eco_sub_manual":`Only when you pick Eco`,"detail.schedule.when_schedule_off":`the schedule is off`,"detail.schedule.when_away":`nobody is home`,"detail.schedule.when_empty":`the room is empty`,"detail.schedule.preheat_sub":`Starts earlier so the room is warm when a warmer block begins`,"detail.schedule.preheat_precool_sub":`Starts earlier so the room is at the target when a block begins`,"detail.schedule.precool_sub":`Starts earlier so the room is cool when a cooler block begins`,"detail.schedule.follow_sub":`A temperature set on the device applies until the next schedule change`,"detail.schedule.follow_sub_no_schedule":`A temperature set on the device applies until you reset it`,"detail.schedule.follow_sub_hold":`A temperature set on the device applies for {time}`,"detail.schedule.follow_sub_perm":`A temperature set on the device applies until you change it back`,"detail.schedule.price_sub":`Target may move with the electricity price`,"detail.schedule.dialog_schedule":`Schedule`,"detail.schedule.dialog_temps":`Comfort & eco`,"detail.price.shift_label":`Target may move by up to`,"detail.price.level_now":`Price right now`,"detail.price.shift_now":`Shift right now`,"detail.price.shift_none":`none`,"detail.price.info":`The price never shifts a temporary temperature, vacation, absence or empty rooms. Analytics still judges comfort against the schedule.`,"detail.energy.store_label":`Charge cheap, coast expensive`,"detail.energy.store_hint":`Relaxes the target while the tariff is expensive and pre-heats cheap hours ahead of it, so the room drifts back onto its comfort target exactly when the expensive stretch ends. Never outside the consent band, and a manual override is left untouched.`,"detail.sensors.add":`Add sensor`,"detail.sensors.temperature":`Room temperature`,"detail.sensors.no_temperature":`No ranked source: the devices control themselves (Managed)`,"detail.sensors.humidity":`Humidity`,"detail.sensors.window":`Window / door`,"detail.sensors.occupancy":`Occupancy`,"detail.sensors.open":`Open`,"detail.sensors.closed":`Closed`,"detail.sensors.occupied":`Occupied`,"detail.sensors.free":`Empty`,"settings.group.attention":`Needs attention`,"settings.group.operation":`Operation`,"settings.group.control":`Control logic`,"settings.group.protection":`Protection`,"settings.group.more":`More`,"settings.back":`Back to settings`,"settings.load_error":`The settings could not be loaded. Nothing is changed until they load.`,"common.retry":`Try again`,"common.remove_named":`Remove {name}`,"common.move_up_named":`Move {name} up`,"common.move_down_named":`Move {name} down`,"common.clear_selection":`Clear selection`,"common.close":`Close`,"common.undo":`Undo`,"common.info":`More information`,"common.help":`Show help`,"tou.enabled":`Enable Time-of-Use awareness`,"tou.enabled_hint":`Shape room targets by tariff tier and pre-condition in cheap windows.`,"tou.source":`Tariff source`,"tou.source_hint":`ThermalAccountant reads whatever you bind here. Pick one source for the current tier and one for planning ahead — anything bound but not selected is kept, just ignored.`,"tou.tier_from":`Current tier from`,"tou.rate_entity":`Cost sensor`,"tou.period_entity":`Period sensor`,"tou.rate_aux_hint":`Optional here: feeds the energy rate sensors and price-weighted planning; the tier still comes from the selected source.`,"tou.thresholds":`Cost thresholds`,"tou.thresholds_hint":`Only needed when no period sensor/flags are bound. Rates at/above each value classify as that tier; rates at/below the ultra-low value classify as ultra-low.`,"tou.peak_threshold":`Peak from`,"tou.mid_threshold":`Mid-peak from`,"tou.ultra_threshold":`Ultra-low up to`,"tou.flags_hint":`Automations that toggle one boolean per tariff period.`,"tou.future_from":`Plan the tariff future from`,"tou.next_change_entity":`Next change sensor`,"tou.next_rate_entity":`Next change rate sensor`,"tou.next_rate_hint":`The rate is mapped to a tier by the cost thresholds, like the cost-sensor source. When the next-period price cannot be placed without thresholds, bind the next-period name sensor below instead. Using an intermediary helper or calendar with custom rules can reduce exposure to provider failures.`,"tou.next_period_entity":`Next period name sensor`,"tou.next_period_hint":`For providers that publish the name of the period that follows (e.g. Hydro One's "next peak": "ulo_mid_peak"). ThermalAccountant reads it with the same wording recognition as the current period, so it learns the coming tier without cost thresholds. Leave empty if your provider has no such sensor.`,"tou.next_change_tier":`Tier after the next change`,"tou.next_change_tier_hint":`Which tier the change leads into — the sensor only gives the time. For a "next peak starts" sensor pick Peak. "Not set" disables the lookahead.`,"tou.not_set":`Not set (no lookahead)`,"tou.clear":`Clear`,"tou.add_calendar":`Add calendar`,"tou.rate_windows":`Manual tariff windows`,"tou.rate_windows_hint":`An alternative to calendar entities: each row applies its rate between two times on the selected days (no day ticked = every day; an end before the start runs past midnight). Rates map to tiers with the same cost thresholds.`,"tou.add_window":`Add window`,"tou.win_rate":`Rate`,"tou.win_start":`Starts at`,"tou.win_end":`Ends at`,"tou.dic_title":`Tiers as your source feeds them`,"tou.dic_hint":`Confirm ThermalAccountant reads the tariff you expect: prices are pulled live from your bound sources whenever you open this view; when a cost source is down the last valid price is kept (marked last known).`,"tou.dic_not_running":`Waiting for the first update cycle to read your tariff sources.`,"tou.dic_now":`now`,"tou.dic_next_badge":`next`,"tou.dic_no_price":`no price`,"tou.dic_last_known":`last known`,"tou.dic_now_label":`Now:`,"tou.dic_next_label":`next:`,"tou.dic_cutoff_hint":`≥ marks a configured cost threshold, not a price; (last known) marks the persisted value used while a cost source is unavailable.`,"tou.dic_unmapped_title":`Vocabulary ThermalAccountant could not place`,"tou.dic_unmapped_hint":`Assign each period name to its tier; the mapping applies from the next update on.`,"tou.dic_assign":`Assign to tier`,"tou.dic_remove_alias":`Assigned by you — click to remove`,"tou.src.rate":`Cost sensor`,"tou.src.period":`Period sensor`,"tou.src.flags":`Period flags`,"tou.src.rate_desc":`Pick this when you have a numeric price but no period text (Tibber, Nord Pool, spot rates, or a price you maintain yourself). Cost thresholds below decide which price counts as peak, mid or ultra-low.`,"tou.src.period_desc":`Pick this when an integration names the active tariff period for you (e.g. Hydro One's active-peak sensor). Words like on-peak, mid-peak, off-peak and overnight are recognized automatically.`,"tou.src.flags_desc":`Fallback for automations that toggle one boolean per tariff period. Tells ThermalAccountant what is active now — nothing about what comes next.`,"tou.lk.calendar":`Tariff calendars`,"tou.lk.next_rate":`Next-change rate sensor`,"tou.lk.next_change":`Next-change sensor`,"tou.lk.none":`No future view`,"tou.lk.calendar_desc":`Recommended. Bind a calendar per tier and ThermalAccountant sees the entire tariff timeline: pre-conditioning fills the room before a peak, coast rules carry it through, exactly at the event boundaries. Works with the built-in Local Calendar — no automations required.`,"tou.lk.next_rate_desc":`Pick this when your provider publishes the price of the period that starts at the next change (a "next rate" sensor). ThermalAccountant classifies that rate with the cost thresholds below to learn which tier is coming; the change time still comes from the next-change timestamp.`,"tou.lk.next_change_desc":`For integrations that only say when the next change starts (e.g. Hydro One's "next peak starts"). ThermalAccountant sees one boundary ahead: it plans to stop or start conditioning there, but nothing beyond. Bind the sensor and pick the tier the change leads into.`,"tou.lk.none_desc":`Shaping only: targets ease while an expensive tier is active and rise during cheap ones, but nothing is pre-conditioned or coasted, because ThermalAccountant can't see the boundaries ahead.`,"tou.tier.peak":`Peak (expensive)`,"tou.tier.mid":`Mid-peak`,"tou.tier.off":`Off-peak`,"tou.tier.ultra_low":`Ultra-low (cheap)`,"tou.day.mon":`Monday`,"tou.day.tue":`Tuesday`,"tou.day.wed":`Wednesday`,"tou.day.thu":`Thursday`,"tou.day.fri":`Friday`,"tou.day.sat":`Saturday`,"tou.day.sun":`Sunday`,"tou.dic_next_hint_no_tier":`The future view is bound but nothing says which tier comes next — pick the tier, or bind the next-period name sensor.`,"tou.dic_next_hint_no_time":`The next-change sensor gave no timestamp (it answered a period name). The coming tier and price show without the time — bind the provider's "next change starts" sensor for the clock.`,"tou.dic_next_hint_no_price":`The next tier is known but no next-period price is available yet; ThermalAccountant will fall back to its last known value for that tier.`,"tou.schedule_title":`Energy price rules`,"tou.schedule_enabled_label":`Enable energy price rules for this room`,"tou.schedule_hint":`Temporary target overrides anchored on a tariff period instead of the clock. The normal schedule and all other rules keep controlling heating and cooling — a row only bends the target while it holds.`,"tou.schedule_empty":`No rows yet. Add one below.`,"tou.schedule_off_hint":`The energy price rules are switched off for this room — its rules stay saved, they just do not act.`,"tou.row_priority_note":`When two rules steer the same side and their windows overlap, the lowest rule wins — drag the handle or use the arrows to reorder.`,"tou.rule_missing":`This row's rule no longer exists — remove the row or add the rule again.`,"tou.row_up":`Move up`,"tou.row_down":`Move down`,"tou.override_delete":`Remove`,"tou.override_enabled":`Row enabled`,"tou.override_name":`Name`,"tou.override_name_hint":`Pick an existing name to switch this row to that shared rule; type a new one to rename (a fresh name forks a copy for this room).`,"tou.rename_hint":`Renaming forks a copy for this room — unless the name matches an existing rule, then both become one shared rule.`,"tou.rule_used_in":`Used in {count} rooms — changes apply to all of them.`,"tou.override_action_label":`Action`,"tou.override_action.set":`Override target temperature to`,"tou.override_action.raise":`Increase target temperature temporarily by`,"tou.override_action.lower":`Decrease target temperature temporarily by`,"tou.override_action.arrive":`Reach target temperature by time`,"tou.override_action.change_mode":`Change mode to`,"tou.change_mode_hint":`Each side picks the mode the room runs for this window. Fan only, dry and device auto stop heating/cooling and park the devices, Off switches them off, heat/cool/auto keep the side running. A blank side leaves that side alone. A mode you pick by hand ends the hold for the rest of the window.`,"tou.side_unchanged":`Unchanged`,"tou.override_tier":`Time of use`,"tou.tier_any":`Any tier`,"tou.override_edge_label":`Anchor`,"tou.override_edge.start":`Period starts`,"tou.override_edge.end":`Period ends`,"tou.override_side.heat":`Heating`,"tou.override_side.cool":`Cooling`,"tou.value_fixed":`Fixed`,"tou.value_comfort":`Comfort`,"tou.value_eco":`Eco`,"tou.override_sides_hint":`Each side can steer a fixed temperature or aim at the room's own Comfort or Eco target. Leave a side blank to skip this row in that mode — a heating-only row never touches cooling.`,"tou.arrive_mode_label":`Arrive`,"tou.arrive_mode.coast":`when a period ends`,"tou.arrive_mode.time":`at a time of day`,"tou.charge_during":`Charge during`,"tou.coast_through":`Coast through`,"tou.override_arrive_at":`Arrive by (HH:MM)`,"tou.arrive_model_note":`The temperature the room must have at the period change is derived from the learned room model, so the room coasts to the target exactly at the arrival time. Until the model is confident, the row holds the flat target.`,"tou.override_until_label":`Holds`,"tou.override_until.tier_window":`Until the next period change`,"tou.override_until.minutes":`For a fixed duration`,"tou.override_until.clock":`Until a wall-clock time`,"tou.override_minutes":`Minutes`,"tou.override_clock":`Until (HH:MM)`,"tou.override_days":`Boundary weekdays`,"tou.override_days_hint":`Only rows whose tier change falls on a ticked day fire. Nothing ticked = every day.`,"tou.override_between_from":`Boundary after (HH:MM)`,"tou.override_between_to":`Boundary before (HH:MM)`,"tou.override_between_hint":`Optional: only fire when the change itself happens inside this time range.`,"tou.save_stage_hint":`Changes are staged — they apply when you collapse this row.`,"tou.save_button":`Save`,"tou.discard_unnamed":`This rule has no name — rules need one. Discard the changes to it?`,"tou.discard_new_rule":`This rule has no name yet — rules need one. Discard it?`,"tou.pick_rule":`Add a row`,"tou.pick_rule_hint":`Copying reuses an existing shared rule (an edit propagates to every room using it); a new rule belongs to this room until another references it.`,"tou.new_rule":`New rule`,"tou.override_arrive_by":`reach by`,"tou.arrive_coast_end":`by the period's end`,"tou.override_until.minutes_short":`for`,"tou.override_until.clock_short":`until`,"tou.fine_tune":`Fine-tune (optional)`,"tou.fine_tune_hint":`The defaults suit typical TOU tariffs. Open to adjust the store limits and price weighting.`,"tou.shaping":`Store limits`,"tou.shaping_hint":`The band no target may leave, the largest swing the store layer may take around the schedule, and the minimum savings that must justify even trying. The room card can adjust the band and the swing.`,"tou.col_heating":`Heating`,"tou.col_cooling":`Cooling`,"tou.both_steps":`Store layer bounds:`,"tou.clamp_min":`Never below`,"tou.clamp_max":`Never above`,"tou.swing":`Max deviation (swing)`,"tou.min_savings":`Min % savings`,"tou.min_savings_hint":`Storing starts only when the cheap window is at least this much below the expensive one. 50% means the cheap price is half.`,"tou.price_weighting":`Price-weighted planning`,"tou.price_weighting_hint":`The RHC charges rooms in cheap blocks and stops at tier changes, coasting through expensive ones on stored heat.`,"tou.arrive_solver":`Segment solver for pre-charging`,"tou.arrive_solver_hint":`Plans arrive and store targets segment by segment across tariff boundaries: precharge in cheap windows, trickle through expensive ones, and land on time. Off keeps the classic single back-cast.`,"tou.cop_weighting":`Efficiency-aware (COP) pricing`,"tou.cop_weighting_hint":`Weights each block by the heat pump's efficiency at that hour's outdoor temperature, using the nameplate specs on the room's device tiles when set.`,"tou.fuel_prices":`Fuel prices`,"tou.fuel_prices_hint":`Cost per input kWh for fuel-burning devices, on the same scale as electricity. Conversions: $/GJ / 3.6, $/therm / 29.3, $/m³ gas / 10.5.`,"tou.fuel_gas":`Natural gas`,"tou.fuel_oil":`Heating oil`,"tou.fuel_propane":`Propane`,"tou.limits_note":`Swing up to {swing} {unit} around the schedule; targets stay inside {hmin}–{hmax} {unit} heating and {cmin}–{cmax} {unit} cooling.`,"tou.room_limits_title":`Room limits`,"tou.room_limits_hint":`Blank fields inherit the global limits (Settings → Energy price).`,"tou.limit_heat_min":`Heating never below`,"tou.limit_heat_max":`Heating never above`,"tou.limit_cool_min":`Cooling never below`,"tou.limit_cool_max":`Cooling never above`,"tou.limit_swing":`Max swing`,"tou.sources_title":`Other energy sources / tiers`,"tou.sources_hint":`Add sensor-driven periods the grid tariff cannot describe — a generator burning gas, solar production, grid-export credit. Each carries its own price and behaves like a tariff period: it overrides the grid tier while its sensor holds, and rules can anchor on its start and end. Listed order = priority. The grid tariff keeps being tracked underneath.`,"tou.sources_cost_hint":`Prices are per kWh in your unit (0 for self-consumed solar, negative for export credit; blank inherits the average of the known costs). A price below that average invites pre-conditioning; above it invites load-shifting away.`,"tou.source_add":`Add energy tier`,"tou.source_default_name":`New energy tier`,"tou.source_name":`Name`,"tou.source_entity":`Sensing entity`,"tou.source_delete":`Remove energy tier`,"tou.source_kind":`Holds while`,"tou.source_kind.binary_on":`Sensor is on`,"tou.source_kind.numeric_above":`Value is above`,"tou.source_kind.numeric_below":`Value is below (negative grid value = export)`,"tou.source_kind.state":`State is one of`,"tou.source_threshold":`Threshold`,"tou.source_states":`States (comma-separated, e.g. Running, Exercising)`,"tou.source_for":`For at least`,"tou.source_cost":`Cost per kWh`,"tou.source_enabled":`Active`,"settings.tou_title":`Energy price`,"settings.intro.tou":`Pick where ThermalAccountant reads electricity prices, and let rooms charge up in cheap hours and coast through expensive ones.`,"settings.orphans_restore_hint":`Create the area again under its original name and the room continues where it left off. Delete a room here if you no longer need it.`,"settings.intro.coil_dry":`After cooling the fan keeps running for a while so the evaporator dries and does not smell musty.`,"settings.summary.off":`Off`,"settings.summary.general_on":`On · controls {count} rooms`,"settings.summary.general_on_one":`On · controls 1 room`,"settings.summary.general_off":`Off · devices regulate themselves`,"settings.summary.vacation_until":`On · {temp} until {date}`,"settings.summary.vacation_open":`On · {temp}, no end date`,"settings.summary.presence":`On · {count} people · away: {action}`,"settings.summary.presence_one":`On · 1 person · away: {action}`,"settings.summary.presence_none":`On · nobody selected yet`,"settings.summary.away_eco":`eco`,"settings.summary.away_off":`off`,"settings.summary.control_rhc":`Predictive (RHC)`,"settings.summary.control_simple":`Simple (on/off)`,"settings.summary.outdoor":`Outdoor {value}`,"settings.summary.outdoor_waiting":`Outdoor sensor has no value`,"settings.summary.weather":`Weather: {name}`,"settings.summary.not_set_up":`Not set up`,"settings.summary.price_unreadable":`No usable value right now`,"settings.summary.tou_enabled":`Energy price active`,"settings.summary.learning_no_rooms":`No rooms yet`,"settings.summary.learning_all":`Learning in all {count} rooms`,"settings.summary.learning_all_one":`Learning in 1 room`,"settings.summary.learning_paused_all":`Paused in all rooms`,"settings.summary.learning_some":`{paused} of {count} rooms paused`,"settings.summary.mold_detect":`Warns from {value}`,"settings.summary.mold_prevent":`prevention +{delta}`,"settings.summary.valve_on":`On · every {days} days`,"settings.summary.compressor_none":`No groups`,"settings.summary.groups":`{count} groups`,"settings.summary.groups_one":`1 group`,"settings.summary.devices":`{count} devices`,"settings.summary.devices_one":`1 device`,"settings.summary.coil_dry_on":`On · {time} after cooling`,"settings.summary.notify":`On · {count} recipients`,"settings.summary.notify_one":`On · 1 recipient`,"settings.summary.notify_none":`On · HA sidebar only`,"settings.summary.reset":`Delete what rooms have learned`,"settings.summary.orphans":`{count} rooms: {names}`,"settings.summary.orphans_one":`1 room: {names}`,"analytics.room":`Room`,"analytics.range":`Time range`,"analytics.rhythm_view":`View`,"analytics.price_shifted_short":`Target shifted by the price`,"analytics.stage_data":`Collect data`,"analytics.stage_data_sub":`Watch idle times and heating or cooling runs`,"analytics.stage_data_sub_heat":`Watch idle times and heating runs`,"analytics.stage_data_sub_cool":`Watch idle times and cooling runs`,"analytics.stage_data_wait":`Idle times recorded, heating or cooling runs still missing`,"analytics.stage_data_wait_heat":`Idle times recorded, heating runs still missing`,"analytics.stage_data_wait_cool":`Idle times recorded, cooling runs still missing`,"analytics.stage_learn":`Learn the room`,"analytics.stage_learn_sub":`Heat loss, heating and cooling power, sun`,"analytics.stage_learn_sub_heat":`Heat loss, heating power, sun`,"analytics.stage_learn_sub_cool":`Heat loss, cooling power, sun`,"analytics.stage_control":`Control predictively`,"analytics.stage_control_sub":`Plans ahead: starts in time, does not overshoot`,"analytics.stage_control_simple":`Off: simple on/off control is selected in the settings`,"analytics.stage_control_managed":`Needs a temperature source; the devices' own sensors can be ranked - until then they control themselves`,"analytics.stage_state_done":`done`,"analytics.stage_state_current":`current step`,"analytics.stage_state_todo":`not yet`,"analytics.stage_state_off":`not used`,"analytics.now_title":`Predictive control running`,"analytics.now_sub":`Right now at {room} inside and {outdoor} outside, according to the learned model:`,"analytics.now_heat":`Heat up by {delta}`,"analytics.now_cool":`Cool down by {delta}`,"analytics.now_minutes":`≈ {time}`,"analytics.now_not_enough":`not possible right now`,"analytics.now_drift":`Without heating or cooling`,"analytics.now_drift_heat":`Without heating`,"analytics.now_drift_cool":`Without cooling`,"duration.minutes":`{n} min`,"duration.hours":`{n} h`,"duration.hours_minutes":`{h} h {m} min`,"sensors.temp_info":`ThermalAccountant measures the room through ranked sources: dedicated sensors and the devices' own sensors alike. The first that reported is the truth; the unit's reading is corrected by the learned head offset. Without any ranked source the devices regulate themselves (Managed).`,"sensors.full_control_note":`Full Control: ThermalAccountant regulates by this sensor. Without it the devices regulate on their own again.`,"sensors.device_sensor":`Sensor in the device`,"sensors.device_sensor_unlearned":`Sensor in the device (offset not learned yet)`,"sensors.device_sensor_note":`ThermalAccountant controls by the device's own sensor. It measures the air at the unit's own spot; where the room carries a second instrument, the learned head offset converts between the two. On its own, the unit's reading is the room's temperature and a dependable source.`,"sensors.outdoor_note":`Only measured and shown, nothing is controlled.`,"sensors.outdoor_no_temperature":`No sensor yet`,"sensors.humidity_info":`Shows the humidity and is needed for the mold warning. Without a sensor the room gets no mold warning.`,"sensors.window_info":`While a window or door is open, ThermalAccountant pauses heating and cooling in this room.`,"sensors.window_open_delay_info":`How long a window has to be open before ThermalAccountant pauses. A short opening then interrupts nothing.`,"sensors.window_close_delay_info":`How long ThermalAccountant waits after closing before it heats or cools again.`,"sensors.occupancy_info":`Motion or presence sensors in the room. ThermalAccountant uses them to learn how much heat people add and can switch an empty room to eco.`,"sensors.occupancy_eco_info":`When all sensors report the room empty for longer than the delay, eco applies until someone is back. The room then only warms up once someone is in it. A temporary temperature, vacation and presence come first.`,"sensors.occupancy_eco_delay_info":`How long all sensors have to report nothing before eco applies (5 to 240 minutes).`,"sensors.occupancy_manual_info":`While the room is used, the device belongs to whoever is there: ThermalAccountant sends nothing — schedule, price rules and the window wait pause, and the remote rules. Mold protection still steps in when the risk is real, and control returns once the room has stayed empty for the delay.`,"sensors.occupancy_manual_delay_info":`How long all sensors have to report nothing before ThermalAccountant commands the room again (1 to 240 minutes). A movement restarts the wait.`,"sensors.none_assigned":`None assigned yet.`,"sensors.use_instead":`Use instead`,"sensors.choose_other":`Choose another entity`,"sensors.choose":`Choose an entity`,"sensors.add_backup":`Add as backup`,"sensors.calibration":`Calibration`,"sensors.calibration_info":`Degrees added to this sensor's reading before ThermalAccountant uses it. Learned corrections apply on top. With no offset of your own the field shows the one in force; emptying it discards the learned correction too.`,"sensors.calibration_hint":`(+ or - offset)`,"sensors.learned_reset_done":`Discarded the learned correction for {name}.`,"sensors.learned_reset_failed":`Could not reset the learned correction.`,"sensors.calibrate_from":`Calibrate from`,"sensors.calibrate_from_clear":`No reference (offset only)`,"sensors.calibrate_from_stale":`no fresh reading`,"sensors.calibrate_from_note":`({offset} from {name})`,"sensors.reported_ago":`reported {time} ago`,"sensors.reported_now":`reported just now`,"sensors.no_report":`no recent report`,"sensors.calibrate_from_info":`Sets this reading to match the chosen source now, then keeps learning against it while it reports. The reference must have reported within the last few minutes.`,"sensors.auto_calibrate":`Automatic calibration`,"sensors.auto_calibrate_info":`Quietly measure the instruments in this group against the group's truth and correct them automatically. A source can only be calibrated against another source of the same type. Switching this off applies every learned correction as zero until it goes back on.`,"sensors.frozen_check":`Suspend stuck sensors`,"sensors.frozen_check_info":`A source in this group that holds its number for the stall window while another source of the same type moves is a replayed or dead reading: it is suspended, the next ranked one in the group takes over, and a notification fires. It returns on its own the moment it changes again. Temperature also needs continuous heating or cooling away from target; freezing exactly on target is equilibrium and never suspended.`,"sensors.suspended":`suspended`,"sensors.suspended_reason":`suspended: {reason}`,"sensors.source_active":`Currently controlling from: {source}`,"sensors.source_backup":`Backup sensor`,"sensors.source_cache":`Last reading (sensor lost)`,"sensors.source_none":`No usable temperature source`,"sensors.src_table_title":`Sources right now`,"sensors.src_age":`{age} min`,"detail.hero.source_backup":`Backup sensor in use`,"detail.hero.source_cache":`Sensor lost - holding last reading`,"common.remove":`Remove`,"sensors.help":`ThermalAccountant suggests the sensors of the room's area. The search under each group also takes a sensor from another area. What a sensor does is explained at the group's info icon.`,"common.decrease":`Decrease`,"common.increase":`Increase`,"schedule_editor.add_block":`Add block`,"schedule_editor.add_existing":`Add existing schedule helper`,"schedule_editor.admin_notice":`Only administrators can change schedules, read-only here.`,"schedule_editor.all_days":`All`,"schedule_editor.block_deleted":`Block {day} {range} deleted`,"schedule_editor.clear_day":`Clear day`,"schedule_editor.comfort_hint":`Uses the comfort temperature of each room ({rooms}).`,"schedule_editor.comfort_hint_plain":`Uses the room's comfort temperature.`,"schedule_editor.conflict":`This schedule was changed elsewhere in the meantime. It now shows that version, your last change was not saved.`,"schedule_editor.cool_above":`Cool above`,"schedule_editor.heat_below":`Heat to`,"schedule_editor.target":`Target temperature`,"schedule_editor.copied":`{day} copied to {count} days`,"schedule_editor.copied_one":`{day} copied to 1 day`,"schedule_editor.copy_body":`The chosen days get the blocks of {day}. What they had before is replaced.`,"schedule_editor.copy_confirm":`Copy`,"schedule_editor.copy_day":`Copy day to…`,"schedule_editor.copy_replaces":`{count} blocks, will be replaced`,"schedule_editor.copy_replaces_one":`1 block, will be replaced`,"schedule_editor.copy_source":`Source`,"schedule_editor.copy_title":`Copy {day}`,"schedule_editor.create":`Create new schedule`,"schedule_editor.create_confirm":`Create`,"schedule_editor.day_actions":`Actions for {day}`,"schedule_editor.day_cleared":`{day} cleared`,"schedule_editor.day_full":`There is no room left for a block on this day.`,"schedule_editor.delete":`Delete schedule`,"schedule_editor.delete_block":`Delete`,"schedule_editor.delete_body":`“{name}” is deleted in Home Assistant. Automations that use it stop working.`,"schedule_editor.delete_body_rooms":`It is also removed from these rooms: {rooms}.`,"schedule_editor.delete_effect_comfort":`No schedule is left in {rooms}, so comfort applies there all the time.`,"schedule_editor.delete_effect_next":`In {room}, “{name}” applies from then on.`,"schedule_editor.delete_confirm":`Delete`,"schedule_editor.delete_only_here_hint":`To stop using it only in {room}, choose “Remove from {room} only”.`,"schedule_editor.delete_selector_note":`In {rooms} the next schedule moves up. The switch entity then picks a different schedule than before.`,"schedule_editor.delete_selector_last":`Where the switch entity in {rooms} points to this schedule, comfort applies all the time afterwards.`,"schedule_editor.delete_sub":`Deletes the helper in Home Assistant`,"schedule_editor.delete_sub_shared":`Deletes the helper in Home Assistant, also for {rooms}`,"schedule_editor.delete_title":`Delete schedule?`,"schedule_editor.drag_hint":`Drag on free space for a new block, drag a block to move it, drag its edges to change the time. A click opens it.`,"schedule_editor.edit":`Edit`,"schedule_editor.empty_day":`No block`,"schedule_editor.error_before_start_midnight":`The end is before the start. Past midnight it takes two blocks: until 24:00 and from 00:00 on {day}.`,"schedule_editor.error_empty":`Start and end are the same.`,"schedule_editor.error_overlap":`Overlaps the block {range}.`,"schedule_editor.from":`From`,"schedule_editor.to":`To`,"schedule_editor.keyboard_hint":`Keyboard: pick a block with Tab, arrow keys move it by 15 minutes, with Shift they change the end. Enter edits, Delete removes. Add blocks through the day's menu.`,"schedule_editor.keys_both":`Own temperatures are stored as a heating and a cooling value. Rooms that only heat or only cool use their side.`,"schedule_editor.load_error":`Could not load the schedule: {error}`,"schedule_editor.not_found":`The schedule {entity} no longer exists in Home Assistant.`,"schedule_editor.create_error":`The schedule could not be created.`,"schedule_editor.name":`Name`,"schedule_editor.name_kept":`Name missing. Until you enter one it stays "{name}".`,"schedule_editor.no_block_eco":`No block: eco`,"schedule_editor.no_block_off":`No block: off`,"schedule_editor.own":`Own`,"schedule_editor.own_title":`Own temperature`,"schedule_editor.own_legend":`the warmer, the stronger`,"schedule_editor.own_legend_cool":`the cooler, the stronger`,"schedule_editor.remove_here":`Remove from {room} only`,"schedule_editor.save_error":`Saving failed: {error}`,"schedule_editor.shared_notice":`Also used by {rooms}. Changes apply there too.`,"schedule_editor.split":`Split over two days`,"schedule_editor.split_blocked":`{day} already has a block in that time. Make room there first.`,"schedule_editor.split_done":`Split over {day} and {next}`,"schedule_editor.start_with":`Start with`,"schedule_editor.temperature":`Temperature`,"schedule_editor.today":`today`,"schedule_editor.tpl_empty":`Empty`,"schedule_editor.tpl_split":`Weekday mornings and evenings`,"schedule_editor.tpl_split_sub":`Mon–Fri 6:00–8:30 and 17:00–22:30, weekend 8:00–23:00`,"schedule_editor.tpl_day":`Daytime`,"schedule_editor.tpl_day_sub":`Every day 7:00–22:00`,"schedule_editor.tpl_home":`Working from home`,"schedule_editor.tpl_home_sub":`Mon–Fri 7:00–22:00, weekend 8:00–23:00`,"schedule_editor.undo_stale":`Can’t undo anymore, the day was changed since.`,"schedule_editor.unused":`Not used by any room yet`,"schedule_editor.used_by":`Used by`,"schedule_editor.view":`View`,"schedule_editor.week":`Week`,"schedule_editor.weekdays":`Weekdays`,"schedule_editor.weekend":`Weekend`,"schedule_editor.yaml_notice":`Set up in YAML, read-only here. Change it in the YAML file, then reload schedules in Home Assistant.`,"error.connection_lost":`No connection to Home Assistant. Try again once it is back.`,"error.unknown":`Unknown error`,"error.timeout":`Home Assistant did not answer in time. Try again.`,"error.unauthorized":`Only administrators can change this.`,"error.not_found":`This no longer exists. Reload the page.`,"error.invalid_format":`A value is out of its allowed range and was not saved.`,"error.no_coordinator":`ThermalAccountant is still starting. Try again in a moment.`,"error.no_model":`This room has no learned model yet.`,"error.invalid_entity":`ThermalAccountant's own entities cannot be used as a device or sensor.`,"error.duplicate_entity":`A device is listed twice.`,"error.duplicate_group_id":`Two compressor groups have the same ID.`,"error.invalid_member":`Only climate entities can be group members.`,"error.duplicate_member":`A device can only be in one compressor group.`,"error.invalid_master_entity":`The main device must be a climate entity.`,"error.master_in_members":`The main device cannot also be a member of its group.`,"error.master_is_other_member":`The main device is a member of another group.`,"error.duplicate_master":`A main device can only belong to one group.`,"error.invalid_action_script":`The action must be a script entity.`,"error.schedule_no_entity":`The schedule was created, but Home Assistant has not listed it yet. Reload the page.`,"settings.save_error":`Not saved: {error}`,"settings.learning_switch":`Learning`,"settings.learning_state.managed":`Learns along, confidence {confidence}. Without a room sensor the device controls itself`,"settings.learning_state.simple":`Learns, confidence {confidence}. Simple control does not use the model`,"settings.boost_done":`{room} now re-learns faster.`,"settings.reset_done":`{room} reset, the model learns from scratch.`,"settings.reset_done_history":`History of {room} deleted.`,"settings.reset_all_done":`All rooms reset, the models learn from scratch.`,"settings.summary.notify_no_source":`On, but mold detection is off`,"vacation.switch":`Lower all rooms`,"presence.switch":`Follow presence`,"coil_dry.switch":`Dry after cooling`,"detail.sensors.co2":`CO₂`,"detail.sensors.voc":`VOC`,"detail.sensors.ventilation":`Ventilation`,"sensors.co2_info":`A CO₂ sensor (ppm) tells when the air is stale. ThermalAccountant then shows a hint, switches a binary sensor for your own automations and can switch a ventilation unit on.`,"sensors.voc_info":`A VOC sensor reacts to cooking, cleaning agents and off-gassing. It works like the CO₂ sensor once you set a threshold in the sensor's unit.`,"sensors.ventilation_info":`A fan, switch or input_boolean that ventilates the room, e.g. an extractor fan or the boost of a ventilation system with heat recovery. Recirculating air (an AC's fan mode) does not lower the CO₂.`,"detail.sensors.ancillary":`Ancillary heat sources`,"sensors.ancillary_info":`Devices that heat the room without being the heating system: an oven venting into the kitchen, a water heater losing standby heat in the utility, a dryer. ThermalAccountant reads each source's power sensor, on/off state or energy counter as a duty fraction, learns how much a full load warms the room, and plans around it while one runs. It accounts for the heat it measures now; it does not forecast when you will cook.`,"sensors.ancillary_note":`Declare the room's big heat-leaking appliances here so the model and the pre-heating stop chasing heat that is already on its way. A power meter or a smart plug gives the best fit.`,"sensors.ancillary_kind":`Reading`,"sensors.ancillary_kind_auto":`Auto-detect`,"sensors.ancillary_kind_power":`Power sensor (W)`,"sensors.ancillary_kind_binary":`On/off state`,"sensors.ancillary_kind_energy":`Energy counter (kWh)`,"sensors.ancillary_nominal":`Nominal load`,"sensors.ancillary_running":`Running`,"sensors.ancillary_idle":`Idle`,"sensors.ventilation_note":`ThermalAccountant switches it on when the air turns bad and off again once it is good, after at least 15 minutes. It only switches off what it switched on itself. With climate control off it switches nothing on, and one it runs goes off.`,"sensors.no_ventilation":`None. Without one, ThermalAccountant only shows the air quality.`,"sensors.air_threshold":`Threshold`,"sensors.co2_threshold_info":`From this value on the air counts as stale, good again below 80 % of it (below 800 ppm at 1000). The German Environment Agency rates below 1000 ppm as harmless and asks for more fresh air from 1000 ppm on.`,"sensors.voc_threshold_info":`In the sensor's unit. VOC sensors report an index, ppb or µg/m³, so there is no default. For a µg/m³ sensor the German Environment Agency rates TVOC above 1000 µg/m³ as conspicuous; index sensors (100 = the room's daily average) often use 250. Good again below 80 % of the threshold. Empty the field to only show the value.`,"sensors.voc_not_judged":`No threshold: the value is only shown.`,"sensors.air_bad":`air quality poor`,"sensors.ventilation_running":`running for the air quality`,"card.hint.air_co2":`CO₂ {value} ppm, air the room`,"card.hint.air_co2_venting":`CO₂ {value} ppm, ventilation on`,"card.hint.air_bad":`Poor air quality, air the room`,"card.hint.air_venting":`Poor air quality, ventilation on`,"analytics.co2":`CO₂`,"panel.tab.schedules":`Schedules`,"schedules.back":`Back to schedules`,"schedules.rooms_title":`Room schedules`,"schedules.covers_title":`Cover schedules`,"schedules.empty":`No schedules yet.`,"schedules.unused":`Not used by any room`,"schedules.note":`Schedules are Home Assistant schedule helpers and not tied to a room: every room can use any of them, for its temperature (room › Schedule & temperatures) or its covers (room › Covers & blinds).`,"schedules.on":`On`,"schedules.off":`Off`,"schedules.on_until":`On until {time}`,"schedules.off_until":`Off until {time}`,"schedule_editor.cover_closed":`Closed`,"schedule_editor.cover_open":`Open`,"schedule_editor.cover_block":`Block`,"schedule_editor.cover_block_legend":`Force position: the covers move to the block's position (0 % = closed). Allow solar protection: ThermalAccountant may shade during the block.`,"schedule_editor.cover_no_block":`No block`,"schedule_editor.cover_no_block_legend":`ThermalAccountant runs the covers itself; with “Allow solar protection” it does not shade.`,"schedule_editor.mixed_notice":`{climate} uses this schedule for the temperature, {cover} for the covers. Every block therefore also gets a position; without one it counts as closed.`,"schedule_editor.delete_effect_cover_none":`In {rooms} the covers then run without a schedule.`,"schedule_editor.delete_selector_last_cover":`If the switch in {rooms} points to this schedule, the covers there run without a schedule afterwards.`,"schedule_editor.cover_position":`Position`,"schedule_editor.cover_position_hint":`0 % = closed, 100 % = open. Applies where a room uses the schedule with “Force position”.`,"schedule_editor.cover_position_gate":`The rooms use this schedule only to allow solar protection: the position does not count there.`,"schedule_editor.tpl_night":`Closed at night`,"schedule_editor.tpl_night_sub":`Every day 22:00–7:00 closed`,"schedules.kind_label":`Schedule for`,"schedules.kind_climate":`Room temperature`,"schedules.kind_cover":`Covers`,"covers.schedule_default_name":`{room} covers`,"schedules.also_in":`Also in {rooms}`,"schedules.covers_in":`Covers: {rooms}`,"schedules.temperature_in":`Temperature: {rooms}`,"panel.credit":`ThermalAccountant is a maintained fork of RoomMind by SnazzyBean, continued separately since v2.0 with multi-source energy and cost optimization.`,"panel.tab.map":`House map`,"error.revision_conflict":`The map was changed elsewhere since you loaded it. Reload it before saving - your unsaved edits stay on screen until then.`,"error.invalid_map":`The map could not be saved because an entry is invalid. Check the drawing and try again.`,"map.loading":`Loading the house map…`,"map.load_error":`The house map could not be loaded: {error}`,"map.save":`Save map`,"map.saved":`Map saved`,"map.unsaved":`Unsaved changes`,"map.reload":`Reload saved map`,"map.tool.select":`Select and pan`,"map.tool.paint":`Paint area`,"map.tool.erase":`Erase cells`,"map.tool.edge":`Draw connection`,"map.tool.edge_erase":`Erase connection`,"map.tool.place":`Place device`,"map.tool.link":`Vertical link`,"map.hint.select":`Drag to pan. Click an area, connection, placement or link anchor to edit it.`,"map.hint.paint":`Drag over free cells to paint them into the chosen area. Double-click inside a closed frame to fill it.`,"map.hint.erase":`Drag over cells to erase them. Placements and connections that lose their cell go with them.`,"map.hint.edge":`Click a border between two areas, or the outer wall, to start a connection, then click the far end to finish the run.`,"map.fill.no_target":`Choose or create an area before filling.`,"map.fill.occupied":`Double-click a free cell inside the frame to fill it.`,"map.fill.open":`Cannot fill: the frame is open or would fill the whole map.`,"map.hint.edge_erase":`Drag along a drawn connection to remove it.`,"map.hint.place":`Click a cell inside an area to place the pending device or object there.`,"map.hint.link":`Click a cell, switch floor, then click a cell there. The two cells become the link anchors.`,"map.zoom_in":`Zoom in`,"map.zoom_out":`Zoom out`,"map.fit":`Fit floor`,"map.overlay":`Temperatures and flow`,"map.plan_theme":`Dark plan mode`,"map.mode.label":`Units`,"map.mode.metric":`Metric (0.5 m)`,"map.mode.imperial":`Imperial (1 ft)`,"map.mode.preview_title":`Change units?`,"map.mode.preview_body":`Cells keep their grid positions, so every measured size changes with the tile. In metric mode each ceiling height rounds up to the next 0.5 m.`,"map.mode.height_change":`{name}: {old} m to {new} m`,"map.mode.more_changes":`… and {count} more`,"map.mode.confirm":`Switch units`,"map.mode.switched":`Units switched`,"map.floors":`Floors`,"map.floor.add":`Add floor`,"map.floor.name":`Floor name`,"map.floor.level":`Level`,"map.floor.ha_floor":`Home Assistant floor`,"map.floor.none":`None`,"map.floor.delete":`Delete floor`,"map.floor.delete_message":`Delete this floor with its areas, connections and placements from the map? The Home Assistant areas themselves stay. Vertical links touching the floor go too.`,"map.floor.new_name":`Floor {n}`,"map.floor.orphan":`Home Assistant floor is gone`,"map.areas":`Areas on this floor`,"map.area.none_on_floor":`No areas drawn on this floor yet.`,"map.area.new_name_placeholder":`New area name`,"map.area.create":`Create area`,"map.area.add_existing":`Add existing area`,"map.area.paint_target":`Painting into`,"map.area.name":`Area name`,"map.area.color":`Color`,"map.area.height":`Ceiling height`,"map.area.delete":`Delete area`,"map.area.delete_message":`Remove this area from the map? The Home Assistant area and its room stay. Its placements and touching links go too.`,"map.area.open_room":`Open room`,"map.area.orphan":`No longer in Home Assistant`,"map.area.cells":`{count} cells`,"map.error.empty_area":`An area has no cells yet. Paint it or delete it before saving.`,"map.edge.kind_window":`Window`,"map.edge.label":`Label`,"map.edge.sensor":`Door sensor`,"map.edge.boundary_id":`Boundary ID (optional)`,"map.edge.boundary_hint":`The room boundary ID this edge mirrors on the room page. Leave empty and the map feeds the zone graph from the measured opening alone.`,"map.edge.width":`Width`,"map.edge.height":`Height`,"map.edge.sill":`Sill height`,"map.edge.flow_area":`Flow area {value} m²`,"map.edge.conductance":`About {value} W/K`,"map.edge.delete":`Delete connection`,"map.edge.interior":`Between {a} and {b}`,"map.edge.exterior":`Outer wall of {a}`,"map.link.title":`Vertical links`,"map.link.none":`No vertical links yet.`,"map.link.first_anchor":`First anchor: {floor} / {area}. Switch floor and click its other cell.`,"map.link.same_floor_error":`A vertical link connects two different floors. Switch floor first.`,"map.link.cell_error":`Click a cell inside a drawn area.`,"map.link.depth":`Depth`,"map.link.default_state":`Assumed state without sensor`,"map.link.plan_area":`Plan area {value} m²`,"map.link.delete":`Delete link`,"map.link.delete_message":`Delete this vertical link from the map?`,"map.placement.entity":`Entity`,"map.placement.object":`Map-only object`,"map.placement.label":`Object label`,"map.placement.icon":`Icon (mdi:…)`,"map.placement.color":`Color`,"map.placement.delete":`Delete placement`,"map.placement.pick_entity_hint":`Pick an entity first, then click its cell.`,"map.placement.label_required":`Give the object a label first.`,"map.placement.kind_entity":`Entity`,"map.placement.kind_object":`Object`,"map.selected.none":`Nothing selected. Click an area, a connection, a placement or a link on the plan.`,"map.selection":`Selection`,"map.stats.house_area":`House floor area`,"map.stats.house_volume":`House volume`,"map.stats.area_area":`Floor area`,"map.stats.area_volume":`Volume`,"map.stats.perimeter":`Perimeter`,"map.stats.exterior_perimeter":`Outer wall`,"map.stats.temp":`Now {value} °C`,"map.orphans.title":`Missing in Home Assistant`,"map.orphans.area":`Area {name} is gone - its cells stay until the area is back or you delete them.`,"map.orphans.floor":`Floor {name} points at a deleted Home Assistant floor.`,"map.orphans.placement":`Placement {id} points at a deleted entity.`,"map.orphans.sensor":`Sensor {id} no longer exists.`,"map.flow.legend":`Moving dashes show heat between areas, warm to cold. Labels are watts from the opening size and the current room temperatures, at the learned effective conductance once saved; a closed door carries only its leakage.`,"map.flow.exterior":`Short ticks on outer walls point the way heat crosses outside. Their strength is relative only - the learned wall loss per room is not drawn per wall.`,"map.flow.now":`Now about {value} from {from} to {to}`,"map.edge.live_rates":`Live room rate: {a} {aRate} °C/h · {b} {bRate} °C/h`}};function bt(){return document.querySelector(`home-assistant`)?.hass?.language??navigator.language??`en`}function D(e,t,n){let r=(yt[t]??yt[t.split(`-`)[0]]??yt.en)[e]??yt.en[e]??e;if(n)for(let[e,t]of Object.entries(n))r=r.replaceAll(`{${e}}`,String(t));return r}var O=`en-GB`,xt=3250368e4,St=1e3,Ct=5e3,wt=.5,Tt=0;function Et(e){typeof e==`number`&&Number.isFinite(e)&&(Tt=e*1e3-Date.now())}function Dt(){return Date.now()+Tt}function k(e,t=0,n=t){return new Intl.NumberFormat(O,{minimumFractionDigits:t,maximumFractionDigits:n}).format(e)}function A(e){return new Intl.NumberFormat(O,{style:`percent`,maximumFractionDigits:0}).format(e/100)}var Ot=`\xA0`;function kt(e,t=0){return new Intl.NumberFormat(O,{maximumFractionDigits:t}).format(e)}function At(e){return e.replace(/ /g,Ot)}function jt(e,t){let n=Math.max(0,Math.round(e)),r=Math.floor(n/60),i=n%60;return At(r===0?D(`duration.minutes`,t,{n:kt(i)}):i===0?D(`duration.hours`,t,{n:kt(r)}):D(`duration.hours_minutes`,t,{h:kt(r),m:kt(i)}))}function Mt(e,t){return e>0&&e<1?jt(e*60,t):At(D(`duration.hours`,t,{n:kt(e,1)}))}function Nt(e,t,n=Dt()/1e3){let r=e-n;return r>0?jt(Math.ceil(r/60),t):``}function Pt(e,t=Dt()/1e3){let n=Math.max(1,Math.floor((t-e)/60)),r=new Intl.RelativeTimeFormat(O,{numeric:`always`});if(n<60)return r.format(-n,`minute`);let i=Math.floor(n/60);return i<48?r.format(-i,`hour`):r.format(-Math.floor(i/24),`day`)}function Ft(e,t){if(e.area_id)return e.area_id;if(e.device_id&&t){let n=t[e.device_id];if(n?.area_id)return n.area_id}return null}function It(e,t,n){return t?Object.values(t).filter(t=>Ft(t,n)===e):[]}function Lt(e){return e==null?1:Math.max(1,Math.ceil((e*1e3-Dt())/6e4))}function Rt(e){return(e?.devices?.length??0)>0||(e?.thermostats?.length??0)>0||(e?.acs?.length??0)>0}function zt(e,t){let n=e?.live,r=!!n&&(n.current_temp!==null||n.current_humidity!==null);return e?.is_outdoor?r?`outdoor`:t>0?`unconfigured`:`empty`:e&&Rt(e)?n?`controlled`:`waiting`:r?`sensor`:t>0?`unconfigured`:`empty`}function Bt(e,t){return t&&e?.climate_control_enabled!==!1}function Vt(e,t){return t!==`rhc`||!e?.temperature_sensor||!e.live?null:e.live.rhc_active?`active`:`learning`}function Ht(e,t){let n=e.live;if(!Bt(e,t))return{key:`card.state.off`,icon:`mdi:power-off`,tone:`off`,power:null};if(n?.window_open)return{key:`card.state.paused`,icon:`mdi:pause-circle-outline`,tone:`paused`,power:null};let r=n?.heating_power??0,i=r>0&&r<100?Math.round(r):null;if(n?.mode===`heating`)return{key:`card.state.heating`,icon:`mdi:fire`,tone:`heat`,power:i};if(n?.mode===`cooling`)return{key:`card.state.cooling`,icon:`mdi:snowflake`,tone:`cool`,power:i};let a=n?.parked_mode??n?.tou_hold;return a===`fan_only`?{key:`mode.fan_only`,icon:`mdi:fan`,tone:`idle`,power:null}:a===`dry`?{key:`mode.dry`,icon:`mdi:water-percent`,tone:`idle`,power:null}:a===`device_auto`?{key:`mode.device_auto`,icon:`mdi:auto-mode`,tone:`idle`,power:null}:a===`off`?{key:`mode.off`,icon:`mdi:power`,tone:`off`,power:null}:{key:`mode.idle`,icon:`mdi:circle-small`,tone:`idle`,power:null}}var Ut={boost:`override.comfort`,eco:`override.eco`,custom:`override.custom`};function Wt(e,t=Date.now()){let n=new Date(e*1e3),r=new Date(t).toDateString()===n.toDateString();return new Intl.DateTimeFormat(O,{...r?{}:{weekday:`short`},hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).format(n)}function Gt(e,t,n){let r=e?.live;if(!e||!r)return[];let i=[];if(r.mold_risk_level===`warning`||r.mold_risk_level===`critical`){let e=r.mold_risk_level===`critical`;i.push({id:`mold_risk`,icon:`mdi:water-alert`,severity:e?`error`:`warn`,key:e?`card.mold_critical`:`card.mold_warning`})}let a=qt(r);if(a&&i.push(a),t!==`controlled`)return i;if(r.window_open&&i.push({id:`window_open`,icon:`mdi:window-open-variant`,severity:`info`,key:`hero.window_open`}),r.manual_hold&&i.push({id:`manual_hold`,icon:`mdi:hand-back-right`,severity:`info`,key:`card.hint.manual_hold`}),Bt(e,n.climateControlActive)||i.push({id:`not_controlled`,icon:`mdi:power-off`,severity:`info`,key:`card.hint.not_controlled`}),r.override_active&&r.override_type){let e=D(Ut[r.override_type],n.language),t=r.override_type===`eco`?`mdi:leaf`:r.override_type===`boost`?`mdi:sofa`:`mdi:thermometer`;r.override_suppressed?i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_paused`,params:{type:e}}):r.override_until==null?i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_permanent`,params:{type:e}}):i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_until`,params:{type:e,time:Wt(r.override_until,n.now)}})}r.compressor_protection_until!=null&&i.push({id:`compressor`,icon:`mdi:timer-sand`,severity:`info`,key:r.compressor_protection_reason===`min_run`?`card.compressor_min_run`:`card.compressor_min_off`,params:{time:jt(Lt(r.compressor_protection_until),n.language)}}),r.presence_away?i.push({id:`presence_away`,icon:`mdi:home-off-outline`,severity:`info`,key:`card.presence_away`}):r.occupancy_vacant&&!r.override_active&&i.push({id:`room_vacant`,icon:`mdi:account-off-outline`,severity:`info`,key:`card.hint.vacant`}),r.mold_prevention_active&&i.push({id:`mold_prevention`,icon:`mdi:shield-check`,severity:`info`,key:`card.mold_prevention`,params:{delta:`${k(n.displayDelta(r.mold_prevention_delta))} ${n.unit}`}});let o=Jt(e);o&&i.push({id:`price_shift`,icon:`mdi:cash-clock`,severity:`info`,key:o.charging?`card.hint.price_cheap`:`card.hint.price_expensive`,params:{delta:`${new Intl.NumberFormat(O,{signDisplay:`always`,maximumFractionDigits:1}).format(n.displayDelta(o.delta))} ${n.unit}`}});let s=Kt(r,n.language);if(s&&i.push(s),r.preheat&&r.mode===r.preheat.mode){let e=r.preheat.mode===`cooling`;i.push({id:`preheat`,icon:`mdi:clock-start`,severity:`info`,key:e?`card.hint.precool`:`card.hint.preheat`,params:{temp:`${n.formatTemp(r.preheat.target)}\u00a0${n.unit}`,time:Wt(r.preheat.at,n.now)}})}return r.learning_paused_reason?i.push({id:`learning_paused`,icon:`mdi:school-outline`,severity:`warn`,key:`hero.rhc_learning_paused`}):Vt(e,n.controlMode)===`learning`&&i.push({id:`rhc_learning`,icon:`mdi:school-outline`,severity:`info`,key:`card.rhc_learning`}),i}function Kt(e,t){if(!e.setback?.devices.length||e.mode!==`idle`)return null;let n=e.setback.until;return{id:`setback`,icon:`mdi:thermometer-chevron-down`,severity:`info`,...n!=null&&n*1e3>Dt()?{key:`card.hint.setback_until`,params:{time:jt(Lt(n),t)}}:{key:`card.hint.setback`}}}function qt(e){if(!e.air_quality_bad)return null;let t=!!e.ventilation_active;return e.air_quality_reason===`co2`&&e.co2!=null?{id:`air_quality`,icon:`mdi:molecule-co2`,severity:`warn`,key:t?`card.hint.air_co2_venting`:`card.hint.air_co2`,params:{value:k(Math.round(e.co2))}}:{id:`air_quality`,icon:`mdi:air-filter`,severity:`warn`,key:t?`card.hint.air_venting`:`card.hint.air_bad`}}function Jt(e){let t=e?.live;if(!t)return null;let n=t.price_shift_heat??0,r=t.price_shift_cool??0,i=e?.climate_mode??`auto`,a=i===`cool_only`||i===`auto`&&t.mode===`cooling`?`cool`:`heat`;(a===`heat`?n:r)===0&&i===`auto`&&(a=a===`heat`?`cool`:`heat`);let o=a===`heat`?n:r;return o?{side:a,delta:o,charging:a===`heat`?o>0:o<0}:null}function Yt(e,t){return D(e.key,t,e.params)}function Xt(e,t){let n=Zt(e),r=n?t?.[n]?.attributes?.next_event:void 0;if(typeof r!=`string`)return null;let i=Date.parse(r);return Number.isFinite(i)?i/1e3:null}function Zt(e){let t=(e?.schedules??[]).filter(e=>!!e.entity_id);return t.length?(t[e?.live?.active_schedule_index??-1]??t[0]).entity_id:null}function Qt(e,t,n){let r=n.language,i=e.live,a=n.now??Dt(),o=!!i?.override_suppressed&&!!i?.override_active;if(t.active&&t.type&&!o){let e=t.until,n;if(e==null)n=D(`detail.reason.permanent`,r);else{let t=Nt(e,r,a/1e3);n=t?D(`detail.reason.until_left`,r,{time:Wt(e,a),left:t}):D(`detail.reason.until`,r,{time:Wt(e,a)})}return{icon:$t[t.type],label:D(Ut[t.type],r),detail:n}}if(n.vacationActive){let e=n.vacationUntil;return{icon:`mdi:airplane`,label:D(`panel.stat.vacation`,r),detail:e&&e<3250368e4?D(`detail.reason.until`,r,{time:new Intl.DateTimeFormat(O,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`}).format(new Date(e*1e3))}):D(`detail.reason.permanent`,r)}}let s=!!i&&i.heat_target===null&&i.cool_target===null,c=i?.tou_hold;if(c)return{icon:`mdi:cash-clock`,label:D(`hero.price_mode_hold`,r,{mode:D(`mode.${c}`,r)}),detail:D(`hero.price_mode_hold_detail`,r)};if(i?.presence_away)return{icon:`mdi:home-off-outline`,label:D(`card.presence_away`,r),detail:o?D(`card.hint.override_paused`,r,{type:D(Ut[i.override_type??`custom`],r)}):D(s?`detail.reason.nobody_home_off`:`detail.reason.nobody_home`,r)};let l=Zt(e);if(!l)return{icon:`mdi:home-thermometer-outline`,label:D(`detail.reason.no_schedule`,r),detail:D(`override.comfort`,r)};let u=n.states?.[l],d=u?.attributes?.friendly_name||l,f=u?.state===`on`,p=!!i?.occupancy_vacant,m=D(s?`detail.off`:f&&!p?`override.comfort`:`override.eco`,r),h=Xt(e,n.states),ee=h?D(`detail.reason.phase_until`,r,{phase:m,time:Wt(h,a)}):m;return p&&f&&(ee=`${D(`card.hint.vacant`,r)} · ${ee}`),{icon:`mdi:calendar-clock`,label:d,detail:ee}}var $t={boost:`mdi:sofa`,eco:`mdi:leaf`,custom:`mdi:thermometer`};function en(e){return e.config?.unit_system?.temperature===`°F`}function j(e){return en(e)?`°F`:`°C`}function tn(e){return e?.current_temp_smoothed??e?.current_temp??null}function M(e,t){return en(t)?e*9/5+32:e}function nn(e,t){return en(t)?(e-32)*5/9:e}function N(e,t){return en(t)?e*9/5:e}function rn(e,t){return en(t)?e*5/9:e}function an(e,t,n=1){return M(e,t).toFixed(n)}function on(e){return en(e)?`1`:`0.5`}function sn(e,t,n){return{min:String(Math.round(M(e,n))),max:String(Math.round(M(t,n)))}}function cn(e,t){let n=Number(e);if(!Number.isFinite(n))return!1;let r=nn(n,t);return r>=5&&r<=35}function P(e,t,n=1,r=n){return k(M(e,t),n,r)}var ln=e=>(Math.round(e*10)/10).toString();function un(e,t){let n=t.windowS??21600,r=t.maxGapS??900,i=t.minSpanK??2,a=t.padK??.4,{width:o,height:s}=t;if(!e?.length)return null;let c=[...e].filter(e=>Number.isFinite(e[0])).sort((e,t)=>e[0]-t[0]);if(!c.length)return null;let l=c[c.length-1][0]-n,u=c.filter(e=>e[0]>=l),d=u.filter(e=>e[1]!=null&&Number.isFinite(e[1]));if(!d.length)return null;let f=[];for(let e of u)e[1]!=null&&Number.isFinite(e[1])&&f.push(e[1]),e[2]!=null&&Number.isFinite(e[2])&&f.push(e[2]);let p=Math.min(...f)-a,m=Math.max(...f)+a;if(m-p<i){let e=(m+p)/2;p=e-i/2,m=e+i/2}let h=e=>(e-l)/n*o,ee=e=>s-(e-p)/(m-p)*s,g=[];for(let e of d){let t=g[g.length-1];t&&e[0]-t[t.length-1][0]<=r?t.push(e):g.push([e])}let te=``,ne=``;for(let e of g){let t=e.map(e=>`${ln(h(e[0]))},${ln(ee(e[1]))}`);if(e.length===1){let t=h(e[0][0]),n=ln(ee(e[0][1]));te+=`M${ln(Math.max(0,t-2))},${n}L${ln(t)},${n}`}else te+=`M${t.join(`L`)}`,ne+=`M${t[0].split(`,`)[0]},${s}L${t.join(`L`)}L${t[t.length-1].split(`,`)[0]},${s}Z`}let re=``,ie=null;for(let e of u){let t=e[2],n=ie!==null&&e[0]-ie[0]<=r;n&&(re+=`H${ln(h(e[0]))}`),t==null||!Number.isFinite(t)?ie=null:(re+=n?`V${ln(ee(t))}`:`M${ln(h(e[0]))},${ln(ee(t))}`,ie=e)}let ae=d[d.length-1];return{area:ne,line:te,target:re,last:{x:h(ae[0]),y:ee(ae[1])}}}var dn=[.5,1,1.5,2,3,4,6,8,12,24];function fn(e){return e===0?`perm`:e==null||e<0?`auto`:e/60}function pn(e){return e===`auto`?null:e===`perm`?0:Math.round(e*60)}var mn={active:!1,type:null,heat:null,cool:null,until:null};function hn(e){return!e?.override_active||!e.override_type?mn:{active:!0,type:e.override_type,heat:e.override_heat,cool:e.override_cool,until:e.override_until}}function gn(e,t,n,r){let i,a;return e===`boost`?(i=n.comfortHeat,a=n.comfortCool):e===`eco`?(i=n.ecoHeat,a=n.ecoCool):(i=r.heat,a=r.cool),t===`heat_only`&&(a=null),t===`cool_only`&&(i=null),{heat:i,cool:a}}function _n(e,t){return e!=null&&t!=null&&t<e}function vn(e,t,n,r,i,a=!1){let o={type:`thermalaccountant/override/set`,area_id:e,override_type:t,duration:n};return a&&(o.until_schedule_change=!0),t===`custom`&&(r!==`cool_only`&&(o.heat=i.heat),r!==`heat_only`&&(o.cool=i.cool)),o}function yn(e){return e?.override_active?e.override_type===`boost`?`comfort`:e.override_type===`eco`?`eco`:null:`schedule`}function bn(e,t){let n=(e?.schedules??[]).some(e=>!!e.entity_id);return[{value:`schedule`,label:D(n?`card.quick.schedule`:`card.quick.normal`,t),icon:n?`mdi:calendar-clock`:`mdi:home-thermometer-outline`},{value:`comfort`,label:D(`override.comfort`,t),icon:`mdi:sofa`},{value:`eco`,label:D(`override.eco`,t),icon:`mdi:leaf`}]}function xn(e,t){return t===`schedule`?{type:`thermalaccountant/override/clear`,area_id:e.area_id}:Sn(e.area_id,t===`comfort`?`boost`:`eco`,e.device_override_hold_minutes,e.climate_mode??`auto`,{heat:0,cool:0})}function Sn(e,t,n,r,i){return n!=null&&n>=0?vn(e,t,n/60,r,i):vn(e,t,4,r,i,!0)}function Cn(e){return!e.is_outdoor}function wn(e){return Object.entries(e).filter(([,e])=>Cn(e)).map(([e])=>e)}function Tn(e,t,n=`rhc`){if(!Cn(e))return`outdoor`;if(t)return`paused`;let r=e.live;return r?.learning_paused_reason?`waiting`:r?.n_observations?e.temperature_sensor?r.rhc_active?`ready`:n===`bangbang`?`simple`:`learning`:`managed`:`no_data`}function En(e,t){if(e==null||t==null||t<e)return null;let n=120-(t-e);return n<=0?null:Math.max(1,Math.ceil(n*3/60))}var F=l`
  :host {
    --rs-radius: var(--ha-card-border-radius, 12px);
    --rs-radius-sm: 8px;
    --rs-fill: color-mix(in srgb, var(--secondary-text-color) 8%, transparent);
    --rs-fill-strong: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
    --rs-fill-primary: color-mix(in srgb, var(--primary-color) 10%, transparent);
    --rs-heat: var(--state-climate-heat-color, var(--warning-color));
    --rs-cool: var(--state-climate-cool-color, var(--info-color));
    --rs-ok: var(--success-color);
    --rs-warn: var(--warning-color);
    --rs-err: var(--error-color);
    /* Status colours as text: half mixed with the text colour reaches 4.5:1 on their own
       12-16 % tint in HA's light and dark theme (orange alone: 1.8:1). Icons keep the plain colour. */
    --rs-heat-text: color-mix(in srgb, var(--rs-heat) 50%, var(--primary-text-color));
    --rs-cool-text: color-mix(in srgb, var(--rs-cool) 50%, var(--primary-text-color));
    --rs-ok-text: color-mix(in srgb, var(--rs-ok) 50%, var(--primary-text-color));
    --rs-warn-text: color-mix(in srgb, var(--rs-warn) 50%, var(--primary-text-color));
    --rs-err-text: color-mix(in srgb, var(--rs-err) 50%, var(--primary-text-color));
    --rs-border: var(--divider-color);
    --rs-border-strong: color-mix(in srgb, var(--primary-text-color) 22%, transparent);
    --rs-surface: var(--card-background-color, var(--ha-card-background));
    --rs-shadow-pop: 0 1px 3px rgb(0 0 0 / 12%), 0 8px 24px rgb(0 0 0 / 22%);
    --rs-shadow-lift: 0 2px 6px rgb(0 0 0 / 14%), 0 14px 36px rgb(0 0 0 / 25%);
    --rs-space-1: 4px;
    --rs-space-2: 8px;
    --rs-space-3: 12px;
    --rs-space-4: 16px;
    --rs-space-5: 20px;
    --rs-space-6: 24px;
    --rs-font-xs: 11px;
    --rs-font-sm: 12px;
    --rs-font-md: 14px;
    --rs-font-lg: 16px;
    --rs-font-xl: 20px;
    --rs-font-display: 48px;
    --rs-touch: 44px;
  }
`,Dn=l`
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
`,On=l`
  .rs-alert {
    margin: 0 0 var(--rs-space-4);
    padding: var(--rs-space-2) var(--rs-space-3);
    border-radius: var(--rs-radius-sm);
    background: color-mix(in srgb, var(--rs-err) 12%, transparent);
    color: var(--rs-err-text);
    font-size: var(--rs-font-md);
    line-height: 1.4;
  }
`;S();var kn=l`
  .floating,
  .floating-surface {
    box-sizing: border-box;
    background: var(--card-background-color, var(--primary-background-color));
    border: 1px solid var(--divider-color);
    border-radius: 8px;
    color: var(--primary-text-color);
    box-shadow:
      0 1px 3px rgb(0 0 0 / 12%),
      0 8px 24px rgb(0 0 0 / 28%);
    animation: floating-fade 0.12s ease-out;
  }

  .floating {
    position: fixed;
    inset: auto;
    margin: 0;
    z-index: 1100;
  }

  .floating:popover-open {
    /* the UA popover style centres and pads the element; placement is ours */
    inset: auto;
    padding: 0;
    overflow: visible;
  }

  .tooltip-surface {
    width: max-content;
    max-width: min(280px, calc(100vw - 16px));
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: normal;
    text-transform: none;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .tooltip-surface:popover-open {
    padding: 8px 12px;
  }

  @keyframes floating-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .floating,
    .floating-surface {
      animation: none;
    }
  }
`,An=6,jn=8;function Mn(e,t,n,r=`center`){let i=e.top+e.height,a;a=n.height-i>=t.height+An+jn?i+An:e.top>=t.height+An+jn?e.top-t.height-An:Math.max(jn,(n.height-t.height)/2);let o=r===`end`?e.left+e.width-t.width:e.left+e.width/2-t.width/2;return o=Math.max(jn,Math.min(o,n.width-t.width-jn)),{top:Math.round(a),left:Math.round(o)}}var Nn=typeof HTMLElement<`u`&&Object.prototype.hasOwnProperty.call(HTMLElement.prototype,`popover`);function Pn(e){if(Nn){e.hasAttribute(`popover`)||e.setAttribute(`popover`,`manual`);try{e.matches(`:popover-open`)||e.showPopover()}catch{}}}function Fn(e){if(e&&Nn)try{e.matches(`:popover-open`)&&e.hidePopover()}catch{}}function In(e,t,n=`center`){let r=Mn(e.getBoundingClientRect(),t.getBoundingClientRect(),{width:window.innerWidth,height:window.innerHeight},n);t.style.top=`${r.top}px`,t.style.left=`${r.left}px`,t.style.visibility=`visible`}function I(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var L=t((()=>{}));S(),L();var Ln=120,Rn=150,zn=class extends x{constructor(...e){super(...e),this.text=``,this.mode=`toggle`,this.disabled=!1,this._open=!1,this._pinned=!1,this._listening=!1,this._onEnter=e=>{e.pointerType!==`mouse`||this.disabled||(clearTimeout(this._closeTimer),this._open||(clearTimeout(this._openTimer),this._openTimer=setTimeout(()=>this._show(),Ln)))},this._onLeave=e=>{e.pointerType===`mouse`&&(clearTimeout(this._openTimer),this._pinned||(clearTimeout(this._closeTimer),this._closeTimer=setTimeout(()=>this.hide(),Rn)))},this._onFocusIn=e=>{this.disabled||e.composedPath()[0]?.matches?.(`:focus-visible`)&&this._show()},this._onFocusOut=e=>{let t=e.relatedTarget;t&&(this.contains(t)||this.renderRoot.contains(t))||this.hide()},this._onClick=e=>{this.disabled||(this.mode===`label`?this.hide():(e.stopPropagation(),clearTimeout(this._openTimer),this._open&&this._pinned?this.hide():(this._pinned=!0,this._show())))},this._onDocPointer=e=>{e.composedPath().includes(this)||this.hide()},this._onKey=e=>{e.key===`Escape`&&(e.stopPropagation(),this.hide())},this._onViewportChange=()=>this.hide()}static{this.styles=[kn,l`
      :host {
        display: inline-flex;
        position: relative;
        vertical-align: middle;
        max-width: 100%;
        min-width: 0;
      }

      .trigger {
        display: inline-flex;
        max-width: 100%;
        min-width: 0;
      }
    `]}connectedCallback(){super.connectedCallback(),this.addEventListener(`pointerenter`,this._onEnter),this.addEventListener(`pointerleave`,this._onLeave),this.addEventListener(`focusin`,this._onFocusIn),this.addEventListener(`focusout`,this._onFocusOut),this.addEventListener(`click`,this._onClick)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`pointerenter`,this._onEnter),this.removeEventListener(`pointerleave`,this._onLeave),this.removeEventListener(`focusin`,this._onFocusIn),this.removeEventListener(`focusout`,this._onFocusOut),this.removeEventListener(`click`,this._onClick),this._clearTimers(),this._removeDocListeners(),this._open=!1,this._pinned=!1}get open(){return this._open}render(){return v`
      <span class="trigger"><slot></slot></span>
      ${this._open?v`<div
              class="floating tooltip-surface"
              role="tooltip"
              @click=${e=>e.stopPropagation()}
            >
              ${this.text?this.text:b}<slot name="content"></slot>
            </div>`:b}
    `}updated(e){if(e.has(`_open`)){let e=this.renderRoot.querySelector(`.floating`);this._open&&e&&(Pn(e),In(this,e)),this.dispatchEvent(new CustomEvent(`tooltip-toggle`,{detail:{open:this._open}}))}if(e.has(`text`)&&this._open){let e=this.renderRoot.querySelector(`.floating`);e&&In(this,e)}}_hasContent(){return!!this.text||!!this.querySelector(`:scope > [slot='content']`)}_show(){clearTimeout(this._closeTimer),this._hasContent()&&(this._open=!0,this._addDocListeners())}hide(){this._clearTimers(),Fn(this.renderRoot?.querySelector(`.floating`)),this._open=!1,this._pinned=!1,this._removeDocListeners()}_addDocListeners(){this._listening||(this._listening=!0,document.addEventListener(`pointerdown`,this._onDocPointer,!0),document.addEventListener(`keydown`,this._onKey,!0),document.addEventListener(`scroll`,this._onViewportChange,!0),window.addEventListener(`resize`,this._onViewportChange,!0))}_removeDocListeners(){this._listening&&(this._listening=!1,document.removeEventListener(`pointerdown`,this._onDocPointer,!0),document.removeEventListener(`keydown`,this._onKey,!0),document.removeEventListener(`scroll`,this._onViewportChange,!0),window.removeEventListener(`resize`,this._onViewportChange,!0))}_clearTimers(){clearTimeout(this._openTimer),clearTimeout(this._closeTimer)}};I([w({type:String})],zn.prototype,`text`,void 0),I([w({type:String,reflect:!0})],zn.prototype,`mode`,void 0),I([w({type:Boolean})],zn.prototype,`disabled`,void 0),I([T()],zn.prototype,`_open`,void 0),zn=I([C(`rs-tooltip`)],zn),S(),E(),L();var Bn=class extends x{constructor(...e){super(...e),this.icon=``,this.text=``,this.variant=`default`,this.iconOnly=!1,this.short=``,this.info=``}static{this.styles=[F,l`
      :host {
        display: inline-flex;
        min-width: 0;
        flex: 0 1 auto;
        --chip-color: var(--secondary-text-color);
      }

      :host([icon-only]) {
        flex: none;
      }

      :host([variant="warn"]) {
        --chip-color: var(--rs-warn);
      }

      :host([variant="error"]) {
        --chip-color: var(--rs-err);
      }

      :host([variant="ok"]) {
        --chip-color: var(--rs-ok);
      }

      .chip {
        height: 26px;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        max-width: 100%;
        padding: 0 10px 0 7px;
        border-radius: 13px;
        border: 1px solid var(--divider-color);
        background: color-mix(in srgb, var(--card-background-color, transparent) 85%, transparent);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--rs-font-sm);
        line-height: 1;
        --mdc-icon-size: 15px;
      }

      :host([variant="warn"]) .chip,
      :host([variant="error"]) .chip,
      :host([variant="ok"]) .chip {
        border-color: color-mix(in srgb, var(--chip-color) 55%, transparent);
        background: color-mix(
          in srgb,
          var(--chip-color) 14%,
          var(--card-background-color, transparent)
        );
      }

      ha-icon {
        color: var(--chip-color);
        flex: none;
        display: inline-flex;
      }

      .text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }

      .short {
        padding: 0 6px;
        font-size: 11px;
        font-weight: 500;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      button.chip.info {
        cursor: pointer;
        padding: 0 8px 0 7px;
      }

      .info-mark {
        --mdc-icon-size: 13px;
        color: var(--secondary-text-color);
        opacity: 0.8;
      }

      button.chip:not(.info) {
        min-width: 26px;
        padding: 0;
        justify-content: center;
        cursor: pointer;
        position: relative;
      }

      /* 26 px chip, 44 px tap target on touch */
      @media (pointer: coarse) {
        button.chip::before {
          content: "";
          position: absolute;
          inset: -9px;
        }
      }

      button.chip:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }
    `]}render(){return this.iconOnly?v`<rs-tooltip .text=${this.text}>
        <button type="button" class="chip" aria-label=${this.text}>
          ${this.short?v`<span class="short">${this.short}</span>`:v`<ha-icon .icon=${this.icon}></ha-icon>`}
        </button>
      </rs-tooltip>`:this.info?v`<rs-tooltip .text=${this.info}>
        <button type="button" class="chip info" aria-label=${`${this.text}. ${this.info}`}>
          <ha-icon .icon=${this.icon}></ha-icon><span class="text">${this.text}</span
          ><ha-icon class="info-mark" icon="mdi:information-outline"></ha-icon>
        </button>
      </rs-tooltip>`:v`<span class="chip">
      <ha-icon .icon=${this.icon}></ha-icon><span class="text">${this.text}</span>
    </span>`}};I([w({type:String})],Bn.prototype,`icon`,void 0),I([w({type:String})],Bn.prototype,`text`,void 0),I([w({type:String,reflect:!0})],Bn.prototype,`variant`,void 0),I([w({type:Boolean,reflect:!0,attribute:`icon-only`})],Bn.prototype,`iconOnly`,void 0),I([w({type:String})],Bn.prototype,`short`,void 0),I([w({type:String})],Bn.prototype,`info`,void 0),Bn=I([C(`rs-hint-chip`)],Bn),Xe();var Vn=e=>e??b;S(),E(),L();var Hn=class extends x{constructor(...e){super(...e),this.icon=``,this.label=``,this.disabled=!1,this.pressed=void 0,this.haspopup=``,this.expanded=!1,this.size=`md`}static{this.styles=[F,l`
      :host {
        display: inline-flex;
        flex: none;
      }

      button {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: none;
        padding: 0;
        margin: 0;
        display: grid;
        place-items: center;
        background: var(--rs-icon-button-background, none);
        color: var(--rs-icon-button-color, inherit);
        cursor: pointer;
        font: inherit;
        --mdc-icon-size: 24px;
        transition: background-color 0.15s ease;
      }

      :host([size="sm"]) button {
        width: 40px;
        height: 40px;
        --mdc-icon-size: 20px;
      }

      @media (pointer: coarse) {
        :host([size="sm"]) button {
          width: var(--rs-touch);
          height: var(--rs-touch);
        }
      }

      button:hover:not(:disabled) {
        background: var(--rs-icon-button-hover, var(--rs-fill-strong));
      }

      button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      button:disabled {
        opacity: 0.35;
        cursor: default;
      }
    `]}focus(e){this.renderRoot.querySelector(`button`)?.focus(e)}focusQuietly(){this.focus(),this.renderRoot.querySelector(`rs-tooltip`)?.hide()}render(){return v`
      <rs-tooltip mode="label" .text=${this.label} .disabled=${this.disabled}>
        <button
          type="button"
          aria-label=${this.label}
          aria-pressed=${Vn(this.pressed===void 0?void 0:String(this.pressed))}
          aria-haspopup=${Vn(this.haspopup||void 0)}
          aria-expanded=${Vn(this.haspopup?String(this.expanded):void 0)}
          ?disabled=${this.disabled}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
      </rs-tooltip>
    `}};I([w({type:String})],Hn.prototype,`icon`,void 0),I([w({type:String})],Hn.prototype,`label`,void 0),I([w({type:Boolean,reflect:!0})],Hn.prototype,`disabled`,void 0),I([w({attribute:!1})],Hn.prototype,`pressed`,void 0),I([w({type:String})],Hn.prototype,`haspopup`,void 0),I([w({type:Boolean})],Hn.prototype,`expanded`,void 0),I([w({type:String,reflect:!0})],Hn.prototype,`size`,void 0),Hn=I([C(`rs-icon-button`)],Hn),S(),E(),L();var Un=class extends x{constructor(...e){super(...e),this.text=``,this.icon=`mdi:information-outline`,this.disclosure=!1,this.expanded=!1,this.label=``,this._open=!1}static{this.styles=l`
    :host {
      display: inline-flex;
      position: relative;
      vertical-align: middle;
      line-height: 0;
    }

    button {
      background: none;
      border: none;
      padding: 2px;
      margin: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
      opacity: 0.65;
      transition:
        opacity 0.15s,
        color 0.15s,
        background 0.15s;
      border-radius: 50%;
      line-height: 0;
    }

    button:hover,
    button:focus-visible {
      opacity: 1;
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 10%, transparent);
      outline: none;
    }

    button:focus-visible {
      box-shadow: 0 0 0 2px var(--primary-color);
    }

    button.open {
      opacity: 1;
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    ha-icon {
      --mdc-icon-size: 16px;
    }

    /* 44 px tap area on touch without growing the icon or moving its neighbours */
    @media (pointer: coarse) {
      button {
        position: relative;
      }
      button::before {
        content: "";
        position: absolute;
        inset: -12px;
      }
    }
  `}render(){return this.disclosure?v`<button
        type="button"
        class=${this.expanded?`open`:``}
        aria-label=${this.label||D(`common.info`,bt())}
        aria-expanded=${this.expanded?`true`:`false`}
        @click=${()=>this.dispatchEvent(new CustomEvent(`info-toggle`))}
      >
        <ha-icon .icon=${this.icon}></ha-icon>
      </button>`:v`
      <rs-tooltip
        .text=${this.text}
        @tooltip-toggle=${e=>{this._open=e.detail.open}}
      >
        <button
          type="button"
          class=${this._open?`open`:``}
          aria-label=${this.label||D(`common.info`,bt())}
          aria-expanded=${this._open?`true`:`false`}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
        <slot slot="content"></slot>
      </rs-tooltip>
    `}};I([w({type:String})],Un.prototype,`text`,void 0),I([w({type:String})],Un.prototype,`icon`,void 0),I([w({type:Boolean})],Un.prototype,`disclosure`,void 0),I([w({type:Boolean})],Un.prototype,`expanded`,void 0),I([w({type:String})],Un.prototype,`label`,void 0),I([T()],Un.prototype,`_open`,void 0),Un=I([C(`rs-info-icon`)],Un),S(),E(),L();var Wn=400,Gn=72,Kn=class extends x{constructor(...e){super(...e),this.config=null,this.isOutdoor=!1,this.climateControlActive=!0,this.controlMode=`rhc`,this.overrideInfo=mn,this.outdoorTemp=null,this.vacationActive=!1,this.vacationUntil=null,this._editingName=!1,this._nameInput=``,this._tick=0,this._spark=null}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      ha-card {
        position: relative;
        overflow: hidden;
        isolation: isolate;
        padding: 18px 20px 20px;
      }

      /* own band below the temperature, edge to edge: the curve never sits behind text */
      .band {
        position: relative;
        height: 72px;
        margin: var(--rs-space-3) -20px 0;
      }

      @media (max-width: 600px) {
        .band {
          height: 56px;
        }
      }

      .band svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
      }

      /* a backing keeps the dashed target line from striking the label through */
      .curve-label {
        position: absolute;
        right: 12px;
        top: 2px;
        padding: 0 4px;
        border-radius: 4px;
        background: var(--ha-card-background, var(--card-background-color));
        font-size: 11px;
        color: var(--secondary-text-color);
      }

      .top {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        min-width: 0;
      }

      .chip {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex: none;
        display: grid;
        place-items: center;
        background: var(--rs-fill);
        color: var(--secondary-text-color);
        --mdc-icon-size: 22px;
      }

      .chip.heat {
        background: color-mix(in srgb, var(--rs-heat) 16%, transparent);
        color: var(--rs-heat);
      }

      .chip.cool {
        background: color-mix(in srgb, var(--rs-cool) 16%, transparent);
        color: var(--rs-cool);
      }

      .who {
        flex: 1;
        min-width: 0;
      }

      .name-row {
        display: flex;
        align-items: center;
        gap: 2px;
        min-width: 0;
      }

      h2 {
        margin: 0;
        font-size: var(--rs-font-lg);
        font-weight: 500;
        line-height: 24px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .name-row rs-icon-button {
        color: var(--secondary-text-color);
        margin: -8px 0;
        /* above the enlarged touch area of the info icon in the line below */
        position: relative;
        z-index: 1;
      }

      .name-edit {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
      }

      .name-input {
        flex: 1;
        min-width: 0;
        font: inherit;
        font-size: var(--rs-font-lg);
        color: var(--primary-text-color);
        background: transparent;
        border: none;
        border-bottom: 2px solid var(--primary-color);
        outline: none;
        padding: 2px 0;
      }

      .name-clear {
        background: none;
        border: none;
        padding: 6px 0;
        font: inherit;
        font-size: var(--rs-font-sm);
        color: var(--primary-color);
        cursor: pointer;
      }

      .name-clear:focus-visible {
        outline: 2px solid var(--primary-color);
        border-radius: 4px;
      }

      .state {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0 4px;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .state .heat {
        color: var(--rs-heat-text);
      }

      .state .cool {
        color: var(--rs-cool-text);
      }

      .now {
        margin-top: 14px;
        font-size: 64px;
        font-weight: 300;
        letter-spacing: -1.5px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        display: flex;
        align-items: flex-start;
      }

      .now small {
        font-size: 22px;
        color: var(--secondary-text-color);
        letter-spacing: 0;
        margin: 6px 0 0 4px;
      }

      .now.none {
        color: var(--secondary-text-color);
      }

      .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 14px;
        margin-top: 10px;
        font-size: 13px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .facts span {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
      }

      .facts .warn {
        color: var(--rs-warn-text);
      }

      .facts .error {
        color: var(--rs-err-text);
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: var(--rs-space-3);
      }

      .chips rs-hint-chip {
        max-width: 100%;
      }

      .nodata {
        margin-top: var(--rs-space-4);
        color: var(--secondary-text-color);
        font-size: var(--rs-font-md);
      }

      .target {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        margin-top: 20px;
        padding-top: 14px;
        border-top: 1px solid var(--divider-color);
      }

      .target .lbl {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .target .v {
        font-size: 28px;
        line-height: 1.2;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }

      .target .v.inactive {
        color: var(--secondary-text-color);
      }

      .why {
        margin-left: auto;
        text-align: end;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        min-width: 0;
        max-width: 60%;
      }

      .why b {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 4px;
        color: var(--primary-text-color);
        font-weight: 500;
        font-size: 13px;
        --mdc-icon-size: 15px;
      }

      .why b span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .why .adj {
        display: block;
        margin-top: 2px;
      }

      ::slotted([slot="control"]) {
        display: block;
        margin-top: var(--rs-space-4);
      }
    `]}connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>this._tick++,3e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}get _lang(){return this.hass?.language??`en`}get _controlled(){return!!this.config?.live&&!this.isOutdoor&&this.climateControlActive}render(){if(!this.hass||!this.area)return b;let e=this.config?.live,t=this._controlled?Ht(this.config,!0):null,n=t&&!e?.window_open&&(t.tone===`heat`||t.tone===`cool`)?t.tone:null,r=n===`heat`?`var(--rs-heat)`:n===`cool`?`var(--rs-cool)`:``;return v`<ha-card style=${r?`--c: ${r}`:`--c: var(--secondary-text-color)`}>
      <div class="top">
        <span class="chip ${n??``}" aria-hidden="true"
          ><ha-icon .icon=${this.area.icon||`mdi:texture-box`}></ha-icon
        ></span>
        <div class="who">
          ${this._editingName?this._renderNameEdit():this._renderName()}
          <div class="state">${this._renderState()}</div>
        </div>
      </div>
      ${e?v`${this._renderTemps(e,!!r)} ${this._renderChips(e)}
            ${this.config&&!this.isOutdoor?this._renderTarget(e):b}`:v`<div class="nodata">
              ${D(this.config?`hero.waiting`:`hero.not_configured`,this._lang)}
            </div>`}
      <slot name="control"></slot>
    </ha-card>`}_renderCurve(e){let t=this.config?.live?.recent_temps;t!==this._sparkFor&&(this._sparkFor=t,this._spark=un(t,{width:Wn,height:Gn,padK:1.4}));let n=this._spark;return n?v`<div class="band">
      <svg viewBox="0 0 ${Wn} ${Gn}" preserveAspectRatio="none" aria-hidden="true">
        ${y`<defs>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--c)" stop-opacity=${e?.2:.12}></stop>
            <stop offset="1" stop-color="var(--c)" stop-opacity="0"></stop>
          </linearGradient>
        </defs>
        <path d=${n.area} fill="url(#fade)"></path>
        ${n.target?y`<path d=${n.target} fill="none" stroke="var(--secondary-text-color)"
                stroke-width="1" stroke-dasharray="3 3" opacity="0.45"
                vector-effect="non-scaling-stroke"></path>`:b}
        <path d=${n.line} fill="none" stroke="var(--c)" stroke-width="1.5" stroke-opacity="0.6"
          stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>`}
      </svg>
      <span class="curve-label" aria-hidden="true"
        >${D(`detail.hero.last_hours`,this._lang)}</span
      >
    </div>`:b}_renderName(){return v`<div class="name-row">
      <h2>${this.config?.display_name||this.area.name}</h2>
      <rs-icon-button
        size="sm"
        icon="mdi:pencil-outline"
        .label=${D(`detail.rename`,this._lang)}
        @click=${this._onEditName}
      ></rs-icon-button>
    </div>`}_renderNameEdit(){let e=this._lang;return v`<div class="name-edit">
        <input
          class="name-input"
          type="text"
          aria-label=${D(`detail.rename`,e)}
          autocomplete="off"
          .value=${this._nameInput}
          placeholder=${D(`room.alias.placeholder`,e)}
          @input=${e=>this._nameInput=e.target.value}
          @keydown=${this._onNameKeydown}
        />
        <rs-icon-button
          size="sm"
          icon="mdi:check"
          .label=${D(`detail.rename_done`,e)}
          @click=${this._onNameDone}
        ></rs-icon-button>
      </div>
      ${this.config?.display_name?v`<button type="button" class="name-clear" @click=${this._onNameClear}>
              ${D(`room.alias.clear`,e)}
            </button>`:b}`}_renderState(){let e=this._lang;if(this.isOutdoor)return v`<span
        >${D(`card.outdoor`,e)} · ${D(`card.measure_only`,e)}</span
      >`;if(!this.config)return v`<span>${D(`card.not_set_up`,e)}</span>`;let t=!this.config.temperature_sensor,n=D(t?`room.control_mode.managed`:`room.control_mode.full_control`,e),r=v`<span>${n}</span>
      <rs-info-icon
        .text=${D(t?`room.control_mode.managed_info`:`room.control_mode.full_control_info`,e)}
      ></rs-info-icon>`;if(!this.config.live)return r;if(!Bt(this.config,this.climateControlActive))return v`<span>${D(`card.state.off`,e)} ·</span>${r}`;let i=Ht(this.config,!0),a=i.tone===`heat`||i.tone===`cool`?i.tone:``;return v`<span class=${a}
        >${D(i.key,e)}${i.power==null?``:` · ${A(i.power)}`}</span
      ><span>·</span>${r}`}_renderTemps(e,t){let n=this._lang,r=j(this.hass),i=[];if(e.current_humidity!=null&&i.push(v`<span
          ><ha-icon icon="mdi:water-percent" aria-hidden="true"></ha-icon>${D(`detail.hero.humidity`,n,{value:A(e.current_humidity)})}</span
        >`),this.outdoorTemp!=null&&!this.isOutdoor&&i.push(v`<span
          ><ha-icon icon="mdi:thermometer-lines" aria-hidden="true"></ha-icon>${D(`detail.hero.outdoor`,n,{value:`${P(this.outdoorTemp,this.hass)} ${r}`})}</span
        >`),!this.isOutdoor){if(e.device_setpoint!=null&&i.push(v`<span
            ><ha-icon
              icon=${e.mode===`cooling`?`mdi:snowflake`:`mdi:radiator`}
              aria-hidden="true"
            ></ha-icon
            >${D(`detail.hero.device_setpoint`,n,{value:`${P(e.device_setpoint,this.hass)} ${r}`})}</span
          >`),e.active_heat_sources&&e.active_heat_sources!==`none`&&i.push(v`<span
            ><ha-icon icon="mdi:swap-horizontal" aria-hidden="true"></ha-icon>${D(e.active_heat_sources===`primary`?`hero.heat_source_primary`:e.active_heat_sources===`secondary`?`hero.heat_source_secondary`:`hero.heat_source_both`,n)}</span
          >`),e.mold_surface_rh!=null){let t=e.mold_risk_level===`critical`?`error`:e.mold_risk_level===`warning`?`warn`:``;i.push(v`<span class=${t}
            ><ha-icon icon="mdi:water-alert" aria-hidden="true"></ha-icon>${D(`room.mold_surface_rh`,n,{value:A(e.mold_surface_rh)})}${e.mold_surface_temp==null?``:` · ${D(`room.mold_surface_temp`,n,{value:`${P(e.mold_surface_temp,this.hass)} ${r}`})}`}</span
          >`)}this._controlled&&Vt(this.config,this.controlMode)===`active`&&i.push(v`<span
            ><ha-icon icon="mdi:brain" aria-hidden="true"></ha-icon>${D(`card.rhc_active`,n)}</span
          >`);let t=e.temp_source;(t===`backup`||t===`cache`)&&i.push(v`<span class="warn"
            ><ha-icon icon="mdi:thermostat-alert" aria-hidden="true"></ha-icon>${D(t===`backup`?`detail.hero.source_backup`:`detail.hero.source_cache`,n)}</span
          >`)}return v`
      ${e.current_temp==null?v`<div class="now none">--</div>`:v`<div class="now">
              ${P(tn(e)??e.current_temp,this.hass)}<small
                >${r}</small
              >
            </div>`}
      ${this._renderCurve(t)}
      ${i.length?v`<div class="facts">${i}</div>`:b}
    `}_chips(e){let t=this._lang;if(this.isOutdoor||!this.config)return[];let n=!!this.config,r=new Set([`override`,`presence_away`,`room_vacant`,`mold_prevention`,`price_shift`,`not_controlled`]),i=Gt(this.config,`controlled`,{climateControlActive:this.climateControlActive,controlMode:this.controlMode,language:t,displayDelta:e=>N(e,this.hass),formatTemp:e=>P(e,this.hass,0,1),unit:j(this.hass)}).filter(e=>!(n&&r.has(e.id))),a=En(e.boost_applied_at,e.n_observations),o=i.filter(e=>a==null||e.id!==`rhc_learning`).map(n=>({icon:n.icon,text:Yt(n,t),variant:n.severity===`info`?`default`:n.severity,info:n.id===`compressor`?D(`hero.compressor_protection_info`,t):n.id===`setback`?D(`hero.setback_info`,t):n.id===`learning_paused`&&e.learning_paused_reason===`outdoor_unavailable`?D(`hero.rhc_learning_paused.outdoor_unavailable`,t):void 0}));return e.compressor_protection_active&&e.compressor_protection_until==null&&o.push({icon:`mdi:timer-sand`,text:D(e.compressor_protection_reason===`min_run`?`hero.compressor_protection_min_run`:`hero.compressor_protection_min_off`,t),variant:`default`,info:D(`hero.compressor_protection_info`,t)}),a!=null&&o.push({icon:`mdi:school-outline`,text:D(`learning.boost_active`,t,{time:jt(a*60,t)}),variant:`default`,info:D(`learning.boost_info`,t)}),e.coil_dry_active&&o.push({icon:`mdi:air-filter`,text:D(e.coil_dry_phase===`drain`?`hero.coil_dry_drain`:`hero.coil_dry`,t,{time:jt(Lt(e.coil_dry_until),t)}),variant:`default`,info:D(`hero.coil_dry_info`,t)}),o}_renderChips(e){let t=this._chips(e);return t.length?v`<div class="chips">
      ${t.map(e=>v`<rs-hint-chip
            .icon=${e.icon}
            .text=${e.text}
            .variant=${e.variant}
            .info=${e.info??``}
          ></rs-hint-chip>`)}
    </div>`:b}_renderTarget(e){let t=this._lang,n=this.overrideInfo,r=e.override_suppressed&&e.override_active,i=n.active&&!r,a=i?n.heat:e.heat_target,o=i?n.cool:e.cool_target,s=this.config?.climate_mode??`auto`,c=e=>P(e,this.hass,0,1),l=j(this.hass),u;if(s===`auto`&&a!=null&&o!=null&&a!==o)u=`${c(a)}–${c(o)} ${l}`;else{let n=i?a??o??e.target_temp:s===`cool_only`?e.target_temp??o:e.target_temp??a,r=e.heat_target===null&&e.cool_target===null,d=e.tou_hold??e.parked_mode??(vt.includes(s)?s:null);u=n==null?r?D(d?`mode.${d}`:`detail.off`,t):`--`:`${c(n)} ${l}`}let d=!this.climateControlActive,f=d?{icon:`mdi:power-off`,label:D(`hero.control_off`,t),detail:D(`card.not_controlled`,t)}:Qt(this.config,n,{language:t,states:this.hass.states,vacationActive:this.vacationActive,vacationUntil:this.vacationUntil}),p=[],m=d?null:Jt(this.config);if(m){let e=`${new Intl.NumberFormat(O,{signDisplay:`always`,maximumFractionDigits:1}).format(N(m.delta,this.hass))} ${l}`,n=m.charging?m.side===`cool`?`hero.price_precooling`:`hero.price_charging`:`hero.price_coasting`;p.push(D(n,t,{value:e}))}return e.mold_prevention_active&&!d&&p.push(D(`card.mold_prevention`,t,{delta:`${k(N(e.mold_prevention_delta,this.hass))} ${l}`})),v`<div class="target">
      <div>
        <div class="lbl">${D(`hero.target`,t)}</div>
        <div class="v ${d?`inactive`:``}">${u}</div>
      </div>
      <div class="why">
        <b
          ><ha-icon .icon=${f.icon} aria-hidden="true"></ha-icon
          ><span>${f.label}</span></b
        >
        ${f.detail} ${p.map(e=>v`<span class="adj">${e}</span>`)}
      </div>
    </div>`}_onEditName(){this._nameInput=this.config?.display_name||``,this._editingName=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(`.name-input`);e?.focus(),e?.select()})}_onNameKeydown(e){e.key===`Enter`?this._onNameDone():e.key===`Escape`&&(e.stopPropagation(),this._editingName=!1)}_fireName(e){this.dispatchEvent(new CustomEvent(`display-name-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_onNameDone(){this._fireName(this._nameInput.trim()),this._editingName=!1}_onNameClear(){this._fireName(``),this._editingName=!1,this._nameInput=``}};I([w({attribute:!1})],Kn.prototype,`hass`,void 0),I([w({attribute:!1})],Kn.prototype,`area`,void 0),I([w({attribute:!1})],Kn.prototype,`config`,void 0),I([w({type:Boolean})],Kn.prototype,`isOutdoor`,void 0),I([w({type:Boolean})],Kn.prototype,`climateControlActive`,void 0),I([w({type:String})],Kn.prototype,`controlMode`,void 0),I([w({attribute:!1})],Kn.prototype,`overrideInfo`,void 0),I([w({attribute:!1})],Kn.prototype,`outdoorTemp`,void 0),I([w({type:Boolean})],Kn.prototype,`vacationActive`,void 0),I([w({attribute:!1})],Kn.prototype,`vacationUntil`,void 0),I([T()],Kn.prototype,`_editingName`,void 0),I([T()],Kn.prototype,`_nameInput`,void 0),I([T()],Kn.prototype,`_tick`,void 0),Kn=I([C(`rs-room-hero`)],Kn);function R(e){return e.detail?.value??e.target.value??``}function z(e,t){e.dispatchEvent(new CustomEvent(`save-status`,{detail:{status:t},bubbles:!0,composed:!0}))}function qn(e,t){e.dispatchEvent(new CustomEvent(`hass-more-info`,{bubbles:!0,composed:!0,detail:{entityId:t}}))}function Jn(e,t){let n=e=>(e??[]).some(e=>e.entity_id===t),r=Object.values(e);return{climate:r.filter(e=>n(e.schedules)).map(e=>e.area_id),cover:r.filter(e=>n(e.cover_schedules)).map(e=>e.area_id)}}function Yn(e,t,n,r,i,a=``){let o=Jn(e,t),s=n===`climate`?`cover`:`climate`,c=o[n].filter(e=>e!==a).map(r),l=o[s].map(r),u=[];return c.length&&u.push(a?D(`schedules.also_in`,i,{rooms:c.join(`, `)}):c.join(`, `)),l.length&&u.push(D(s===`cover`?`schedules.covers_in`:`schedules.temperature_in`,i,{rooms:l.join(`, `)})),u.join(` · `)}function Xn(e,t){return n=>e[n]?.display_name||t?.[n]?.name||n}S(),E(),L();var Zn=class extends x{constructor(...e){super(...e),this.label=``,this.info=``,this.hint=``}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      .head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-1);
        /* keeps the info icon's touch area off the control below */
        margin-bottom: var(--rs-space-3);
        font-size: var(--rs-font-md);
        color: var(--primary-text-color);
      }

      /* 12 px keep the info icon's touch area off the control beside it */
      .inline {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
      }

      .control {
        flex: 1;
        min-width: 0;
      }

      rs-info-icon {
        flex: none;
      }

      .hint {
        margin-top: var(--rs-space-1);
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }
    `]}render(){let e=this.info?v`<rs-info-icon .text=${this.info}></rs-info-icon>`:b,t=this.hint?v`<div class="hint">${this.hint}</div>`:b;return this.label?v`<div class="head"><span>${this.label}</span>${e}</div>
        <slot></slot>
        ${t}`:v`<div class="inline">
        <div class="control"><slot></slot></div>
        ${e}
      </div>
      ${t}`}};I([w({type:String})],Zn.prototype,`label`,void 0),I([w({type:String})],Zn.prototype,`info`,void 0),I([w({type:String})],Zn.prototype,`hint`,void 0),Zn=I([C(`rs-field`)],Zn),S(),E(),L();var Qn=class extends x{constructor(...e){super(...e),this.icon=``,this.heading=``,this.secondary=``,this.value=``,this.clickable=!1,this.href=``,this.chevron=!1,this.switch=!1,this.checked=!1,this.disabled=!1,this.iconLabel=``,this.variant=`default`,this.iconColor=``,this.plainIcon=!1,this.selected=!1,this.status=``,this.wrap=!1,this.singleLine=!1}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
        --row-icon: var(--rs-row-icon-color, var(--secondary-text-color));
      }

      :host([variant="danger"]) {
        --row-icon: var(--rs-err);
      }

      :host([variant="primary"]) {
        --row-icon: var(--primary-color);
      }

      :host([variant="warn"]) {
        --row-icon: var(--rs-warn);
      }

      .row {
        display: flex;
        align-items: center;
        gap: var(--rs-space-4);
        min-height: 56px;
        padding: 0 var(--rs-list-row-padding, var(--rs-space-4));
        box-sizing: border-box;
        min-width: 0;
      }

      .main {
        flex: 1;
        min-width: 0;
        align-self: stretch;
        display: flex;
        align-items: center;
        gap: var(--rs-space-4);
        padding: var(--rs-space-2) 0;
        margin: 0;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        text-decoration: none;
      }

      button.main,
      a.main,
      .row.toggle .main {
        cursor: pointer;
      }

      /* the whole row reacts, the focus ring hugs the row */
      .row:has(button.main:hover, a.main:hover),
      .row.toggle:hover {
        background: var(--rs-fill);
      }

      button.main:focus-visible,
      a.main:focus-visible {
        outline: none;
      }

      .row:has(button.main:focus-visible, a.main:focus-visible) {
        box-shadow: inset 0 0 0 2px var(--primary-color);
        border-radius: var(--rs-radius-sm);
      }

      :host([disabled]) .main {
        opacity: 0.5;
        cursor: default;
      }

      .ic {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex: none;
        display: grid;
        place-items: center;
        background: var(--rs-fill);
        color: var(--row-icon);
        --mdc-icon-size: 22px;
        border: none;
        padding: 0;
        margin: 0;
        font: inherit;
      }

      .ic.tinted {
        background: color-mix(in srgb, var(--row-icon) 14%, transparent);
      }

      .ic.plain {
        background: none;
        width: 40px;
        --mdc-icon-size: 24px;
      }

      button.ic {
        cursor: pointer;
        position: relative;
      }

      button.ic:hover {
        background: var(--rs-fill-strong);
      }

      button.ic:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      @media (pointer: coarse) {
        button.ic::before {
          content: "";
          position: absolute;
          inset: -2px;
        }
      }

      .txt {
        flex: 1;
        min-width: 0;
      }

      .heading {
        font-size: var(--rs-font-md);
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      :host([variant="danger"]) .heading {
        color: var(--rs-err-text);
      }

      :host([variant="primary"]) .heading {
        color: var(--primary-color);
        font-weight: 500;
      }

      .secondary {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        margin-top: 2px;
        line-height: 1.4;
        overflow-wrap: anywhere;
      }

      .secondary:empty {
        display: none;
      }

      .value {
        flex: none;
        max-width: 45%;
        font-size: var(--rs-font-md);
        color: var(--secondary-text-color);
        text-align: end;
        font-variant-numeric: tabular-nums;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .chev {
        flex: none;
        color: var(--secondary-text-color);
        --mdc-icon-size: 22px;
        display: inline-flex;
      }

      ::slotted([slot="end"]) {
        flex: none;
      }

      ha-switch {
        flex: none;
      }

      :host([wrap]) .heading {
        white-space: normal;
        overflow-wrap: anywhere;
      }

      :host([single-line]) .secondary {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      :host([selected]) .row {
        background: var(--rs-fill-primary);
        border-radius: var(--rs-radius-sm);
      }

      :host([selected]) .heading {
        color: var(--primary-color);
        font-weight: 500;
      }

      :host([selected]) .ic {
        background: color-mix(in srgb, var(--primary-color) 16%, transparent);
        color: var(--primary-color);
      }

      .dot {
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        box-sizing: border-box;
        background: var(--rs-ok);
      }

      .dot.off {
        background: transparent;
        border: 1.5px solid var(--disabled-text-color, var(--secondary-text-color));
      }
    `]}render(){let e=this._renderIcon(),t=v`
      <span class="txt">
        <div class="heading">${this.heading}</div>
        <div class="secondary">${this.secondary}<slot name="secondary"></slot></div>
      </span>
      ${this.value?v`<span class="value">${this.value}</span>`:b}
      ${this.status?v`<span class="dot ${this.status}" aria-hidden="true"></span>`:b}
      ${this.chevron?v`<ha-icon class="chev" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>`:b}
    `;if(this.switch)return v`<div class="row toggle">
        ${e}
        <div class="main" @click=${this._onToggleRowClick}>${t}</div>
        <slot name="end"></slot>
        <ha-switch
          .checked=${this.checked}
          .disabled=${this.disabled}
          aria-label=${this.heading}
          @change=${this._onSwitchChange}
        ></ha-switch>
      </div>`;let n;return n=this.href&&!this.disabled?v`<a class="main" href=${this.href} aria-current=${this.selected?`page`:b}
        >${t}</a
      >`:this.clickable?v`<button
        type="button"
        class="main"
        ?disabled=${this.disabled}
        aria-current=${this.selected?`page`:b}
        @click=${this._onRowClick}
      >
        ${t}
      </button>`:v`<div class="main">${t}</div>`,v`<div class="row">${e}${n}<slot name="end"></slot></div>`}_renderIcon(){if(!this.icon)return b;let e=`ic ${this.plainIcon?`plain`:``} ${this.iconColor?`tinted`:``}`,t=this.iconColor?`--row-icon: ${this.iconColor}`:``;return this.iconLabel?v`<rs-tooltip mode="label" .text=${this.iconLabel}>
        <button
          type="button"
          class=${e}
          style=${t}
          aria-label=${`${this.iconLabel}: ${this.heading}`}
          @click=${this._onIconClick}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
      </rs-tooltip>`:v`<span class=${e} style=${t} aria-hidden="true"
      ><ha-icon .icon=${this.icon}></ha-icon
    ></span>`}focus(e){let t=this.renderRoot?.querySelector(`a.main, button.main`);t?t.focus(e):super.focus(e)}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}_onRowClick(e){e.stopPropagation(),this.disabled||this._fire(`row-click`)}_onIconClick(e){e.stopPropagation(),this._fire(`icon-click`)}_onToggleRowClick(){this.disabled||this._fire(`toggle-changed`,!this.checked)}_onSwitchChange(e){e.stopPropagation();let t=e.target,n=t.checked;t.checked=this.checked,this._fire(`toggle-changed`,n)}};I([w({type:String})],Qn.prototype,`icon`,void 0),I([w({type:String})],Qn.prototype,`heading`,void 0),I([w({type:String})],Qn.prototype,`secondary`,void 0),I([w({type:String})],Qn.prototype,`value`,void 0),I([w({type:Boolean,reflect:!0})],Qn.prototype,`clickable`,void 0),I([w({type:String})],Qn.prototype,`href`,void 0),I([w({type:Boolean})],Qn.prototype,`chevron`,void 0),I([w({type:Boolean,reflect:!0})],Qn.prototype,`switch`,void 0),I([w({type:Boolean})],Qn.prototype,`checked`,void 0),I([w({type:Boolean,reflect:!0})],Qn.prototype,`disabled`,void 0),I([w({type:String,attribute:`icon-label`})],Qn.prototype,`iconLabel`,void 0),I([w({type:String,reflect:!0})],Qn.prototype,`variant`,void 0),I([w({type:String,attribute:`icon-color`})],Qn.prototype,`iconColor`,void 0),I([w({type:Boolean,attribute:`plain-icon`})],Qn.prototype,`plainIcon`,void 0),I([w({type:Boolean,reflect:!0})],Qn.prototype,`selected`,void 0),I([w({type:String})],Qn.prototype,`status`,void 0),I([w({type:Boolean,reflect:!0})],Qn.prototype,`wrap`,void 0),I([w({type:Boolean,reflect:!0,attribute:`single-line`})],Qn.prototype,`singleLine`,void 0),Qn=I([C(`rs-list-row`)],Qn),S(),E(),L();var $n=class extends x{constructor(...e){super(...e),this.activeIndex=-1,this.selectorEntity=``,this.editing=!1,this.rooms={},this.roomId=``}_usage(e){return Yn(this.rooms,e,this._kind,Xn(this.rooms,this.hass?.areas),this.hass.language,this.roomId)}_optionLabel(e){let t=this._getFriendlyName(e),n=Yn(this.rooms,e,this._kind,Xn(this.rooms,this.hass?.areas),this.hass.language);return n?`${t} · ${n}`:t}static{this.sharedStyles=l`
    :host {
      display: block;
    }

    .schedule-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 12px;
    }

    .schedule-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 8px;
      transition:
        background 0.3s,
        opacity 0.3s;
    }

    .schedule-row.active {
      background: color-mix(in srgb, var(--success-color) 10%, transparent);
    }
    .schedule-row.inactive {
      background: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
    }
    .schedule-row.unreachable {
      background: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
      opacity: 0.4;
    }

    .schedule-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 500;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--divider-color, #e0e0e0);
      color: var(--primary-text-color);
      flex-shrink: 0;
    }
    .schedule-row.active .schedule-number {
      background: var(--success-color);
      color: var(--text-primary-color, #fff);
    }

    .schedule-status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .schedule-row.active .schedule-status-dot {
      background: var(--success-color);
      box-shadow: 0 0 6px color-mix(in srgb, var(--success-color) 50%, transparent);
    }
    .schedule-row.inactive .schedule-status-dot {
      background: var(--disabled-text-color, #bdbdbd);
    }
    .schedule-row.unreachable .schedule-status-dot {
      background: var(--disabled-text-color, #bdbdbd);
    }

    .schedule-name {
      flex: 1;
      font-size: 14px;
      font-weight: 500;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .schedule-link {
      cursor: pointer;
    }
    .schedule-link:hover {
      text-decoration: underline;
    }
    .schedule-row.active .schedule-name {
      color: var(--primary-text-color);
    }
    .schedule-row.inactive .schedule-name {
      color: var(--secondary-text-color);
    }
    .schedule-row.unreachable .schedule-name {
      color: var(--secondary-text-color);
    }

    .schedule-status {
      font-size: 12px;
      white-space: nowrap;
    }
    /* green text on the green tint stays under 4.5:1; dot and number carry the colour */
    .schedule-row.active .schedule-status {
      color: var(--primary-text-color);
    }
    .schedule-row.inactive .schedule-status {
      color: var(--secondary-text-color);
    }
    .schedule-row.unreachable .schedule-status {
      color: var(--secondary-text-color);
    }

    .schedule-controls {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }

    .add-schedule-row {
      margin-top: 4px;
    }
    .add-schedule-row ha-select {
      width: 100%;
    }

    .no-schedules {
      font-size: 13px;
      color: var(--secondary-text-color);
      padding: 12px 0;
      text-align: center;
    }

    .selector-section {
      margin-top: 16px;
    }

    .selector-value {
      font-size: 12px;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }

    /* .inline-warning is the same pill outside the selector context (#395). */
    .selector-warning,
    .inline-warning {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      padding: 10px 14px;
      border-radius: 8px;
      background: color-mix(in srgb, var(--warning-color) 10%, transparent);
      color: var(--primary-text-color);
      font-size: 13px;
    }
    .selector-warning ha-icon,
    .inline-warning ha-icon {
      --mdc-icon-size: 18px;
      flex-shrink: 0;
      color: var(--warning-color);
    }
  `}_getScheduleState(e,t){if(t===0)return`inactive`;if(e===this.activeIndex)return`active`;if(!this.selectorEntity)return e===0?`active`:`unreachable`;let n=this.hass?.states?.[this.selectorEntity];if(!n)return`inactive`;if(this.selectorEntity.startsWith(`input_boolean.`))return e<=1?`inactive`:`unreachable`;if(this.selectorEntity.startsWith(`input_number.`)){let r=Number(n.attributes?.min??1),i=Number(n.attributes?.max??t);return e+1>=r&&e+1<=i?`inactive`:`unreachable`}return`inactive`}_getAvailableEntities(e){return this.hass?.states?Object.keys(this.hass.states).filter(t=>t.startsWith(`schedule.`)&&!e.has(t)):[]}_getFriendlyName(e){return this.hass?.states?.[e]?.attributes?.friendly_name||e}_renderAddRow(e,t,n){return v`
      <div class="add-schedule-row">
        <ha-select
          .value=${``}
          .label=${e}
          .options=${t.map(e=>({value:e,label:this._optionLabel(e)}))}
          @selected=${e=>{let t=R(e);t&&(n(t),requestAnimationFrame(()=>{e.target.value=``}))}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
          naturalMenuWidth
        >
          ${t.map(e=>v` <ha-list-item value=${e}>${this._optionLabel(e)}</ha-list-item> `)}
        </ha-select>
      </div>
    `}_renderSelectorSection(e,t,n,r,i){if(e<2)return b;let a=this.selectorEntity?this.hass?.states?.[this.selectorEntity]:null;return v`
      <div class="selector-section">
        <rs-field .info=${n}>
          <ha-entity-picker
            .hass=${this.hass}
            .label=${t}
            .value=${this.selectorEntity}
            .includeDomains=${[`input_boolean`,`input_number`]}
            allow-custom-entity
            @value-changed=${e=>{e.stopPropagation(),i(e.detail?.value??``)}}
          ></ha-entity-picker>
        </rs-field>
        ${this.selectorEntity&&a?v`
                <div class="selector-value">
                  ${D(this.selectorEntity.startsWith(`input_boolean.`)?`schedule.selector_value_boolean`:`schedule.selector_value_number`,this.hass.language,{value:this.selectorStateText()})}
                </div>
              `:b}
        ${e>1&&!this.selectorEntity?v`
                <div class="selector-warning">
                  <ha-icon icon="mdi:alert-outline"></ha-icon>
                  ${r}
                </div>
              `:b}
      </div>
    `}selectorStateText(){let e=this.selectorEntity?this.hass?.states?.[this.selectorEntity]:void 0;if(!e)return``;if(this.selectorEntity.startsWith(`input_boolean.`)){let t=this.hass.language;if(e.state===`on`)return D(`detail.on`,t);if(e.state===`off`)return D(`detail.off`,t)}return this.hass.formatEntityState?.(e)??e.state}_renderScheduleControls(e,t,n,r,i=``){let a=this.hass.language,o=t>=2;return v`
      <span class="schedule-controls">
        ${o&&e>0?v`<rs-icon-button
                size="sm"
                icon="mdi:arrow-up"
                .label=${D(`common.move_up_named`,a,{name:i})}
                @click=${()=>n(e,-1)}
              ></rs-icon-button>`:b}
        ${o&&e<t-1?v`<rs-icon-button
                size="sm"
                icon="mdi:arrow-down"
                .label=${D(`common.move_down_named`,a,{name:i})}
                @click=${()=>n(e,1)}
              ></rs-icon-button>`:b}
        <rs-icon-button
          size="sm"
          icon="mdi:close"
          .label=${D(`common.remove_named`,a,{name:i})}
          @click=${()=>r(e)}
        ></rs-icon-button>
      </span>
    `}_openEntityInfo(e){qn(this,e)}};I([w({attribute:!1})],$n.prototype,`hass`,void 0),I([w({type:Number})],$n.prototype,`activeIndex`,void 0),I([w({type:String})],$n.prototype,`selectorEntity`,void 0),I([w({type:Boolean})],$n.prototype,`editing`,void 0),I([w({attribute:!1})],$n.prototype,`rooms`,void 0),I([w({type:String})],$n.prototype,`roomId`,void 0),S();var er=l`
  ha-textfield,
  ha-select,
  ha-entity-picker,
  ha-combo-box {
    --mdc-shape-small: 8px;
    --mdc-shape-medium: 8px;
    --md-filled-text-field-container-shape: 8px;
    --md-outlined-text-field-container-shape: 8px;
    display: block;
    border-radius: 8px;
    overflow: hidden;
    isolation: isolate;
    /* clip-path is more reliable than overflow:hidden for shape clipping
       on the bottom corners of MDC filled inputs. */
    clip-path: inset(0 round 8px);
  }

  /* ha-entity-picker wraps an inner ha-combo-box that doesn't always
     reach the host's bottom edge. Use a tighter clip so the visible
     input's bottom matches the inner's top radius. */
  ha-entity-picker {
    clip-path: inset(0 round 8px 8px 4px 4px);
  }
`;S(),E(),L();var tr=class extends x{constructor(...e){super(...e),this.options=[],this.value=null,this.label=``,this.size=`md`,this.disabled=!1,this.wrap=!1,this.textWrap=!1,this.reselect=!1}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      /* labels win over icons when space runs out (see _fit) */
      :host([compact]) ha-icon {
        display: none;
      }

      .seg {
        display: flex;
        gap: 3px;
        padding: 3px;
        border-radius: 10px;
        background: var(--rs-fill);
      }

      :host([wrap]) .seg {
        flex-wrap: wrap;
      }

      :host([wrap]) button {
        flex: 1 0 auto;
      }

      button {
        flex: 1 1 0;
        min-width: 0;
        height: 34px;
        padding: 0 6px;
        border: none;
        border-radius: 8px;
        background: none;
        color: var(--secondary-text-color);
        font: inherit;
        font-size: 13px;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        cursor: pointer;
        white-space: nowrap;
        --mdc-icon-size: 16px;
        transition:
          background-color 0.15s ease,
          color 0.15s ease;
      }

      @media (pointer: coarse) {
        :host([size="md"]) button {
          height: var(--rs-touch);
        }
      }

      :host([size="sm"]) button {
        height: 28px;
        padding: 0 10px;
        font-size: 12px;
      }

      /* sm stays compact; the tap target grows only vertically, sideways it would cover a neighbour */
      @media (pointer: coarse) {
        :host([size="sm"]) button {
          position: relative;
          height: 36px;
        }
        :host([size="sm"]) button::before {
          content: "";
          position: absolute;
          inset: -4px 0;
        }
      }

      button span {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* long labels wrap inside the button; the chip grows a line instead of cutting text off */
      :host([text-wrap]) button {
        white-space: normal;
        height: auto;
        min-height: 34px;
        padding-block: 4px;
      }

      :host([text-wrap]) button span {
        line-height: 1.25;
      }

      @media (pointer: coarse) {
        :host([text-wrap][size="md"]) button {
          min-height: var(--rs-touch);
        }
        :host([text-wrap][size="sm"]) button {
          min-height: 36px;
        }
      }

      button:hover:not(:disabled):not([aria-disabled="true"]):not([aria-checked="true"]) {
        color: var(--primary-text-color);
        background: var(--rs-fill);
      }

      /* primary tint plus edge: a plain card-coloured chip vanished on the dark track */
      button[aria-checked="true"] {
        background: color-mix(in srgb, var(--primary-color) 16%, var(--rs-surface));
        color: var(--primary-text-color);
        box-shadow:
          inset 0 0 0 1px color-mix(in srgb, var(--primary-color) 55%, transparent),
          0 1px 2px rgb(0 0 0 / 18%);
      }

      button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      button:disabled,
      button[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
      }

      ha-icon {
        flex: none;
      }

      @media (prefers-reduced-motion: reduce) {
        button {
          transition: none;
        }
      }
    `]}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(()=>this._fit()),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}updated(){this._fit()}_fit(){if(!this.options.some(e=>e.icon))return;this.removeAttribute(`compact`);let e=[...this.renderRoot.querySelectorAll(`button span`)].some(e=>e.scrollWidth>e.clientWidth+1);this.toggleAttribute(`compact`,e)}render(){let e=this.options.filter(e=>!e.disabled&&!this.disabled),t=this.options.some(e=>e.value===this.value)?this.value:e[0]?.value??null;return v`
      <div class="seg" role="radiogroup" aria-label=${this.label} @keydown=${this._onKey}>
        ${this.options.map(e=>{let n=e.value===this.value;return v`<button
            type="button"
            role="radio"
            data-value=${e.value}
            aria-checked=${n?`true`:`false`}
            tabindex=${e.value===t?`0`:`-1`}
            aria-disabled=${e.disabled?`true`:`false`}
            ?disabled=${this.disabled}
            @click=${()=>this._pick(e)}
          >
            ${e.icon?v`<ha-icon .icon=${e.icon}></ha-icon>`:b}
            <span>${e.label}</span>
          </button>`})}
      </div>
    `}_pick(e){this.disabled||e.disabled||e.value===this.value&&!this.reselect||this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:e.value},bubbles:!0,composed:!0}))}_onKey(e){if(![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let t=[...this.renderRoot.querySelectorAll(`button:not(:disabled):not([aria-disabled="true"])`)];if(!t.length)return;e.preventDefault();let n=t.indexOf(e.composedPath()[0]),r=getComputedStyle(this).direction===`rtl`,i;if(e.key===`Home`)i=0;else if(e.key===`End`)i=t.length-1;else{let a;a=e.key===`ArrowDown`||e.key!==`ArrowUp`&&e.key===`ArrowRight`!==r,i=n<0?a?0:t.length-1:(n+(a?1:-1)+t.length)%t.length}this.renderRoot.querySelectorAll(`button`).forEach(e=>e.tabIndex=e===t[i]?0:-1),t[i].focus()}};I([w({attribute:!1})],tr.prototype,`options`,void 0),I([w({attribute:!1})],tr.prototype,`value`,void 0),I([w({type:String})],tr.prototype,`label`,void 0),I([w({type:String,reflect:!0})],tr.prototype,`size`,void 0),I([w({type:Boolean,reflect:!0})],tr.prototype,`disabled`,void 0),I([w({type:Boolean,reflect:!0})],tr.prototype,`wrap`,void 0),I([w({type:Boolean,reflect:!0,attribute:`text-wrap`})],tr.prototype,`textWrap`,void 0),I([w({type:Boolean})],tr.prototype,`reselect`,void 0),tr=I([C(`rs-segmented`)],tr),S(),E(),L();var nr=[0,.5,1,1.5,2];function rr(e,t){return`±${new Intl.NumberFormat(O,{maximumFractionDigits:1}).format(N(e,t))} ${j(t)}`}var ir=class extends x{constructor(...e){super(...e),this.priceShift=0,this.climateMode=`auto`,this.priceLevel=null,this.shiftHeat=0,this.shiftCool=0,this.touEnabled=!1,this.touStore=!1,this.globalLimits=gt,this.roomLimits={}}static{this.styles=[F,l`
      :host {
        display: block;
      }

      .intro {
        margin: 0 0 var(--rs-space-4);
        font-size: var(--rs-font-md);
        line-height: 1.5;
        color: var(--secondary-text-color);
      }

      .label {
        font-size: var(--rs-font-md);
        margin-bottom: var(--rs-space-2);
      }

      .status {
        margin-top: var(--rs-space-2);
        --rs-list-row-padding: 0;
      }

      .limits-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
        margin: var(--rs-space-3) 0;
      }
      .limits-grid ha-textfield {
        width: 100%;
      }
    `]}updated(e){super.updated(e),this.touEnabled&&this.priceShift>0&&this.dispatchEvent(new CustomEvent(`price-shift-changed`,{detail:{value:0},bubbles:!0,composed:!0}))}render(){let e=this.hass.language;return v`
      ${this.touEnabled?b:v`<p class="intro">${D(`schedule.price_shift_hint`,e)}</p>
              <div class="label" aria-hidden="true">${D(`detail.price.shift_label`,e)}</div>
              <rs-segmented
                wrap
                .label=${D(`detail.price.shift_label`,e)}
                .options=${nr.map(t=>({value:String(t),label:t===0?D(`schedule.price_shift_off`,e):rr(t,this.hass)}))}
                .value=${this._selected()}
                @value-changed=${this._onChange}
              ></rs-segmented>`}
      <div class="status">
        <rs-list-row
          icon="mdi:cash-clock"
          .heading=${D(`detail.price.level_now`,e)}
          .value=${D(`settings.price_level_${this.priceLevel||`unknown`}`,e)}
        ></rs-list-row>
        ${!this.touEnabled&&this.priceShift>0?v`<rs-list-row
                icon="mdi:thermometer-lines"
                .heading=${D(`detail.price.shift_now`,e)}
                .value=${this._shiftNowText()}
              ></rs-list-row>`:b}
        ${this.touEnabled?v`<rs-list-row
                  switch
                  wrap
                  .heading=${D(`detail.energy.store_label`,e)}
                  .checked=${this.touStore}
                  @toggle-changed=${e=>this.dispatchEvent(new CustomEvent(`tou-store-changed`,{detail:{value:e.detail}}))}
                ></rs-list-row>
                <p class="intro">${D(`detail.energy.store_hint`,e)}</p>
                ${this.touStore?v`<p class="intro">${this._limitsNote(e)}</p>
                        <div class="label">${D(`tou.room_limits_title`,e)}</div>
                        <div class="limits-grid">
                          ${this._limitField(`heat_min`,D(`tou.limit_heat_min`,e),j(this.hass))}
                          ${this._limitField(`heat_max`,D(`tou.limit_heat_max`,e),j(this.hass))}
                          ${this._limitField(`cool_min`,D(`tou.limit_cool_min`,e),j(this.hass))}
                          ${this._limitField(`cool_max`,D(`tou.limit_cool_max`,e),j(this.hass))}
                          ${this._limitField(`swing`,D(`tou.limit_swing`,e),`Δ${j(this.hass)}`)}
                        </div>
                        <p class="intro">${D(`tou.room_limits_hint`,e)}</p>`:b}`:b}
      </div>
    `}_limitValue(e){let t=this.roomLimits[e];return typeof t==`number`?String(e===`swing`?N(t,this.hass):M(t,this.hass)):``}_limitField(e,t,n){return v`<ha-textfield
      type="number"
      step="0.5"
      .value=${this._limitValue(e)}
      .label=${t}
      .suffix=${n}
      @change=${t=>{let n=t.target.value.trim(),r=null;if(n!==``){let t=parseFloat(n);if(isNaN(t))return;r=e===`swing`?rn(t,this.hass):nn(t,this.hass)}this.dispatchEvent(new CustomEvent(`tou-limit-changed`,{detail:{key:`tou_${e}`,value:r}}))}}
    ></ha-textfield>`}_limitsNote(e){let t=_t(this.globalLimits,this.roomLimits);return D(`tou.limits_note`,e,{swing:String(N(t.swing,this.hass)),hmin:String(M(t.heat_min,this.hass)),hmax:String(M(t.heat_max,this.hass)),cmin:String(M(t.cool_min,this.hass)),cmax:String(M(t.cool_max,this.hass)),unit:j(this.hass)})}_selected(){let e=nr.find(e=>Math.abs(this.priceShift-e)<.01);return e===void 0?``:String(e)}_signed(e){return`${new Intl.NumberFormat(O,{maximumFractionDigits:1,signDisplay:`exceptZero`}).format(N(e,this.hass))} ${j(this.hass)}`}_shiftNowText(){let e=this.hass.language,t=this.shiftHeat||0,n=this.shiftCool||0;return this.climateMode===`heat_only`?t?this._signed(t):D(`detail.price.shift_none`,e):this.climateMode===`cool_only`?n?this._signed(n):D(`detail.price.shift_none`,e):!t&&!n?D(`detail.price.shift_none`,e):`${D(`schedule.row_heat`,e)} ${this._signed(t)} · ${D(`schedule.row_cool`,e)} ${this._signed(n)}`}_onChange(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`price-shift-changed`,{detail:{value:Number(e.detail.value)},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],ir.prototype,`hass`,void 0),I([w({type:Number})],ir.prototype,`priceShift`,void 0),I([w({type:String})],ir.prototype,`climateMode`,void 0),I([w({attribute:!1})],ir.prototype,`priceLevel`,void 0),I([w({type:Number})],ir.prototype,`shiftHeat`,void 0),I([w({type:Number})],ir.prototype,`shiftCool`,void 0),I([w({type:Boolean})],ir.prototype,`touEnabled`,void 0),I([w({type:Boolean})],ir.prototype,`touStore`,void 0),I([w({attribute:!1})],ir.prototype,`globalLimits`,void 0),I([w({attribute:!1})],ir.prototype,`roomLimits`,void 0),ir=I([C(`rs-price-shift`)],ir);var ar=[`monday`,`tuesday`,`wednesday`,`thursday`,`friday`,`saturday`,`sunday`],or=1440,sr=[`temperature`,`heat_temperature`,`cool_temperature`];function cr(){return ar.map(()=>[])}function lr(e){let[t=`0`,n=`0`,r=`0`]=String(e).split(`:`),i=Number(t)*3600+Number(n)*60+Number(r);return Number.isFinite(i)?i>=86399?or:Math.max(0,Math.min(or,Math.round(i/60))):0}function ur(e){return`${dr(e)}:00`}function dr(e){let t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,`0`)}:${String(n).padStart(2,`0`)}`}function fr(e){return e.map(e=>`${dr(e.start)}–${dr(e.end)}`).join(`, `)}function pr(e){return[...e].sort((e,t)=>e.start-t.start)}function mr(e){return ar.map(t=>{let n=e[t];return Array.isArray(n)?pr(n.filter(e=>!!e&&typeof e==`object`&&`from`in e&&`to`in e).map(e=>{let t={start:lr(e.from),end:lr(e.to)};return e.data&&typeof e.data==`object`&&Object.keys(e.data).length>0&&(t.data={...e.data}),t})):[]})}function hr(e){let t={};return ar.forEach((n,r)=>{t[n]=pr(e[r]??[]).map(e=>{let t={from:ur(e.start),to:ur(e.end)};return e.data&&Object.keys(e.data).length>0&&(t.data={...e.data}),t})}),t}function gr(e,t){return JSON.stringify(hr(e))===JSON.stringify(hr(t))}function _r(e,t=15){return Math.max(0,Math.min(or,Math.round(e/t)*t))}function vr(e,t){return{min:t>0?e[t-1].end:0,max:t<e.length-1?e[t+1].start:or}}function yr(e,t){let n=0;for(let r of pr(e)){if(t>=r.start&&t<r.end)return null;if(r.end<=t)n=r.end;else return{min:n,max:r.start}}return{min:n,max:or}}function br(e,t,n,r){return e.map((e,i)=>i===t?pr(e.map((e,t)=>t===n?r:e)):e)}function xr(e,t,n,r){let i=e[t],a=i[n];if(!a)return e;let o=a.end-a.start,{min:s,max:c}=vr(i,n),l=Math.max(s,Math.min(r,c-o));return l===a.start?e:br(e,t,n,{...a,start:l,end:l+o})}function Sr(e,t,n,r,i){let a=e[t],o=a[n];if(!o)return e;let{min:s,max:c}=vr(a,n),l=r===`start`?{...o,start:Math.max(s,Math.min(i,o.end-15))}:{...o,end:Math.min(c,Math.max(i,o.start+15))};return l.start===o.start&&l.end===o.end?e:br(e,t,n,l)}function Cr(e,t,n,r,i){let a=e[t],o=a[n];return!o||r>=i||r<0||i>1440||a.filter((e,t)=>t!==n).some(e=>e.start<i&&r<e.end)?null:br(e,t,n,{...o,start:r,end:i})}function wr(e,t,n,r,i){let a=e[t],o=yr(a,Math.min(Math.max(n,0),1439));if(!o||o.max-o.min<15)return null;let s=Math.max(o.min,Math.min(n,r)),c=Math.min(o.max,Math.max(n,r));c-s<15&&(s+15<=o.max?c=s+15:(c=o.max,s=c-15));let l={start:s,end:c};i&&Object.keys(i).length>0&&(l.data={...i});let u=pr([...a,l]);return{week:e.map((e,n)=>n===t?u:e),index:u.indexOf(l)}}function Tr(e){let t=pr(e);if(t.length===0)return{start:480,end:600};let n=t[t.length-1];if(1440-n.end>=120)return{start:n.end,end:n.end+120};let r=null,i=0;for(let e of[...t,{start:or,end:or}]){let t=e.start-i;t>=15&&(!r||t>r.end-r.start)&&(r={start:i,end:e.start}),i=Math.max(i,e.end)}return r?{start:r.start,end:Math.min(r.end,r.start+120)}:null}function Er(e,t,n){return e.map((e,r)=>r===t?e.filter((e,t)=>t!==n):e)}function Dr(e,t){return e.map((e,n)=>n===t?[]:e)}function Or(e,t,n){let r=e[t]??[];return e.map((e,i)=>i!==t&&n.includes(i)?r.map(e=>({...e,...e.data?{data:{...e.data}}:{}})):e)}function kr(e,t,n,r,i){let a=e[t]?.[n];if(!a||i<=0||r>=1440)return null;let o=(t+1)%7,s=e[t].filter((e,t)=>t!==n);if(s.some(e=>e.end>r)||e[o].some(e=>e.start<i))return null;let c=(e,t)=>({start:e,end:t,...a.data?{data:{...a.data}}:{}});return e.map((e,n)=>n===t?pr([...s,c(r,or)]):n===o?pr([...e,c(0,i)]):e)}function Ar(e){if(typeof e==`number`&&Number.isFinite(e))return e;if(typeof e==`string`&&e.trim()!==``&&Number.isFinite(Number(e)))return Number(e)}function jr(e){let t=e.data??{};return{heat:Ar(t.heat_temperature),cool:Ar(t.cool_temperature),single:Ar(t.temperature)}}function Mr(e){let t=jr(e);return t.heat===void 0&&t.cool===void 0&&t.single===void 0}function Nr(e,t,n={heat:!0,cool:!0}){let r={...e??{}};if(t===null)for(let e of sr)delete r[e];else{let e=Ar(r.temperature);delete r.temperature,e!==void 0&&(n.heat&&t.heat===void 0&&Ar(r.heat_temperature)===void 0&&(r.heat_temperature=e),n.cool&&t.cool===void 0&&Ar(r.cool_temperature)===void 0&&(r.cool_temperature=e)),t.heat!==void 0&&(r.heat_temperature=t.heat),t.cool!==void 0&&(r.cool_temperature=t.cool)}return Object.keys(r).length>0?r:void 0}function Pr(e,t){let n=Math.round(e/t)*t;return Number(n.toFixed(2))}function Fr(e){let t=e.data?.position;if(t===void 0||t===``||typeof t==`boolean`)return;let n=Number(t);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):void 0}function Ir(e,t){let n=Math.round(Math.max(0,Math.min(100,t)));return{...e??{},position:n}}function Lr(e){return e.every(e=>e.every(e=>Fr(e)!==void 0))?e:e.map(e=>e.map(e=>Fr(e)===void 0?{...e,data:Ir(e.data,0)}:e))}function Rr(e){return e.some(e=>e.some(e=>e.data?.position!==void 0))}function zr(...e){return e.map(([e,t])=>({start:lr(e),end:lr(t)}))}var Br=e=>[0,1,2,3,4].map(e),Vr=[{id:`split`,make:()=>[...Br(()=>zr([`06:00`,`08:30`],[`17:00`,`22:30`])),zr([`08:00`,`23:00`]),zr([`08:00`,`23:00`])]},{id:`day`,make:()=>ar.map(()=>zr([`07:00`,`22:00`]))},{id:`home`,make:()=>[...Br(()=>zr([`07:00`,`22:00`])),zr([`08:00`,`23:00`]),zr([`08:00`,`23:00`])]}],Hr=[{id:`night`,make:()=>ar.map(()=>zr([`00:00`,`07:00`],[`22:00`,`24:00`]).map(e=>({...e,data:{position:0}})))}],Ur={weekdays:[0,1,2,3,4],weekend:[5,6],all:[0,1,2,3,4,5,6]};function Wr(e,t=new Date){let n;try{n=new Intl.DateTimeFormat(`en-US`,{timeZone:e,weekday:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).formatToParts(t)}catch{n=new Intl.DateTimeFormat(`en-US`,{weekday:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).formatToParts(t)}let r=e=>n.find(t=>t.type===e)?.value??``;return{day:Math.max(0,[`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`,`Sun`].indexOf(r(`weekday`))),minute:Number(r(`hour`))%24*60+Number(r(`minute`))}}var Gr={3:`error.connection_lost`,timeout:`error.timeout`,unauthorized:`error.unauthorized`,not_found:`error.not_found`,invalid_format:`error.invalid_format`,no_coordinator:`error.no_coordinator`,no_model:`error.no_model`,invalid_entity:`error.invalid_entity`,duplicate_entity:`error.duplicate_entity`,duplicate_group_id:`error.duplicate_group_id`,invalid_member:`error.invalid_member`,duplicate_member:`error.duplicate_member`,invalid_master_entity:`error.invalid_master_entity`,master_in_members:`error.master_in_members`,master_is_other_member:`error.master_is_other_member`,duplicate_master:`error.duplicate_master`,invalid_action_script:`error.invalid_action_script`,schedule_no_entity:`error.schedule_no_entity`,revision_conflict:`error.revision_conflict`,invalid_map:`error.invalid_map`},Kr=class extends Error{constructor(e,t=e){super(t),this.code=e}};function B(e,t,n){if(e===3)return D(`error.connection_lost`,n);let r=e??{},i=r.code??r.error?.code,a=i===void 0?void 0:Gr[String(i)];if(a)return D(a,n);let o=r.message??r.error?.message;return typeof o==`string`&&o?o:t}function qr(e,t){return e.states[t]?.attributes?.editable===!0}function Jr(e){return e.user?.is_admin===!0}async function Yr(e){let t=await e.callWS({type:`config/entity_registry/list`}),n=new Map;for(let e of t)e.platform===`schedule`&&n.set(e.unique_id,e.entity_id);return n}async function Xr(e,t){return mr((await e.callWS({type:`call_service`,domain:`schedule`,service:`get_schedule`,target:{entity_id:t},return_response:!0})).response?.[t]??{})}async function Zr(e,t){let n=e.states[t]?.attributes?.friendly_name||t;if(qr(e,t)){let[n,r]=await Promise.all([Yr(e),e.callWS({type:`schedule/list`})]);for(let e of r)if(n.get(e.id)===t)return{entityId:t,itemId:e.id,name:e.name,icon:e.icon,week:mr(e),snapshot:Qr(e)}}return{entityId:t,itemId:null,name:n,week:await Xr(e,t),snapshot:``}}function Qr(e){let t=hr(mr(e));for(let e of Object.values(t))for(let t of e)t.data&&=Object.fromEntries(Object.entries(t.data).sort(([e],[t])=>e<t?-1:1));return JSON.stringify({name:e.name,icon:e.icon??``,week:t})}async function $r(e,t){return(await e.callWS({type:`schedule/list`})).find(e=>e.id===t)??null}async function ei(e,t,n,r,i){return e.callWS({type:`schedule/update`,schedule_id:t,name:n,...r?{icon:r}:{},...hr(i)})}async function ti(e,t,n){let r=await e.callWS({type:`schedule/create`,name:t,icon:`mdi:calendar-clock`,...hr(n)});for(let t=0;t<10;t++){let t=(await Yr(e)).get(r.id);if(t)return t;await new Promise(e=>setTimeout(e,300))}throw new Kr(`schedule_no_entity`)}async function ni(e,t){await e.callWS({type:`schedule/delete`,schedule_id:t})}S(),E(),L();var ri=class extends x{constructor(...e){super(...e),this.options=[],this.selected=``}static{this.styles=l`
    :host {
      display: block;
    }

    .radio-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 14px;
      color: var(--primary-text-color);
    }
  `}render(){return v`
      <div class="radio-group">
        ${this.options.map(e=>v`
            <label>
              <ha-radio
                .checked=${this.selected===e.value}
                .value=${e.value}
                @change=${this._onRadioChange}
              ></ha-radio>
              ${e.label}
            </label>
          `)}
      </div>
    `}_onRadioChange(e){let t=e.target;t.checked&&this.dispatchEvent(new CustomEvent(`selected-changed`,{detail:t.value,bubbles:!0,composed:!0}))}};I([w({type:Array})],ri.prototype,`options`,void 0),I([w({type:String})],ri.prototype,`selected`,void 0),ri=I([C(`rs-radio-group`)],ri),S(),E(),L();var ii=class extends x{constructor(...e){super(...e),this.defaultName=``,this.kind=`climate`,this.plain=!1,this._name=``,this._template=``,this._busy=!1,this._error=``,this._create=async()=>{let e=this._name.trim();if(e&&!this._busy){this._busy=!0,this._error=``;try{let t=this._templates().find(e=>e.id===this._template),n=await ti(this.hass,e,t?t.make():cr());this.dispatchEvent(new CustomEvent(`schedule-created`,{detail:{entityId:n,kind:this.kind}}))}catch(e){let t=this.hass.language;this._error=B(e,D(`schedule_editor.create_error`,t),t)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._name=this.defaultName}firstUpdated(){this.renderRoot.querySelector(`ha-textfield`)?.focus()}render(){let e=this.hass.language;return v`<div class="create">
      <ha-textfield
        .label=${D(`schedule_editor.name`,e)}
        .value=${this._name}
        required
        autocomplete="off"
        @input=${e=>this._name=e.target.value}
        @keydown=${e=>e.key===`Enter`&&this._create()}
      ></ha-textfield>
      <span class="create-label">${D(`schedule_editor.start_with`,e)}</span>
      <rs-radio-group
        .options=${[{value:``,label:D(`schedule_editor.tpl_empty`,e)},...this._templates().map(t=>({value:t.id,label:`${D(`schedule_editor.tpl_${t.id}`,e)} (${D(`schedule_editor.tpl_${t.id}_sub`,e)})`}))]}
        .selected=${this._template}
        @selected-changed=${e=>{e.stopPropagation(),this._template=e.detail}}
      ></rs-radio-group>
      ${this._error?v`<span class="create-error" role="alert">${this._error}</span>`:b}
      <div class="create-actions">
        <ha-button
          appearance="plain"
          ?disabled=${this._busy}
          @click=${()=>this.dispatchEvent(new CustomEvent(`create-cancelled`))}
          >${D(`detail.cancel`,e)}</ha-button
        >
        <ha-button .loading=${this._busy} ?disabled=${!this._name.trim()} @click=${this._create}
          >${D(`schedule_editor.create_confirm`,e)}</ha-button
        >
      </div>
    </div>`}_templates(){return this.kind===`cover`?Hr:Vr}willUpdate(e){e.has(`kind`)&&!this._templates().some(e=>e.id===this._template)&&(this._template=``)}static{this.styles=[F,er,l`
      :host {
        display: block;
      }
      .create {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin: 4px 0 16px;
        padding: 12px 14px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
      }
      :host([plain]) .create {
        margin: 0;
        padding: 0;
        border: none;
      }
      .create-label {
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .create-actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .create-error {
        color: var(--rs-err-text);
        font-size: 13px;
      }
    `]}};I([w({attribute:!1})],ii.prototype,`hass`,void 0),I([w({type:String})],ii.prototype,`defaultName`,void 0),I([w({type:String})],ii.prototype,`kind`,void 0),I([w({type:Boolean,reflect:!0})],ii.prototype,`plain`,void 0),I([T()],ii.prototype,`_name`,void 0),I([T()],ii.prototype,`_template`,void 0),I([T()],ii.prototype,`_busy`,void 0),I([T()],ii.prototype,`_error`,void 0),ii=I([C(`rs-schedule-create`)],ii),S(),E(),L();var ai=[0,6,12,18,24],oi=class extends x{constructor(...e){super(...e),this.blocks=[],this.nowMinute=-1,this.color=`var(--rs-heat)`,this.label=``}static{this.styles=[F,Dn,l`
      :host {
        display: block;
        margin-top: var(--rs-space-2);
      }

      .track {
        position: relative;
        height: 10px;
        border-radius: 5px;
        background: var(--rs-fill-strong);
      }

      .block {
        position: absolute;
        top: 0;
        bottom: 0;
        min-width: 3px;
        box-sizing: border-box;
        border-radius: 5px;
        border: 1px solid color-mix(in srgb, var(--block-color) 70%, transparent);
        background: color-mix(in srgb, var(--block-color) 45%, var(--rs-surface));
      }

      .now {
        position: absolute;
        top: -3px;
        bottom: -3px;
        width: 2px;
        margin-left: -1px;
        border-radius: 1px;
        background: var(--primary-text-color);
      }

      .axis {
        position: relative;
        height: 14px;
        margin-top: 2px;
        font-size: var(--rs-font-xs);
        line-height: 14px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .axis span {
        position: absolute;
        transform: translateX(-50%);
        white-space: nowrap;
      }

      .axis span.first {
        transform: none;
      }

      .axis span.last {
        transform: translateX(-100%);
      }
    `]}render(){let e=e=>`${e/or*100}%`;return v`
      <span class="sr-only">${this.label}</span>
      <div class="track" aria-hidden="true" style="--block-color:${this.color}">
        ${this.blocks.map(t=>v`<span
              class="block"
              style="left:${e(t.start)};width:${e(t.end-t.start)}"
            ></span>`)}
        ${this.nowMinute>=0?v`<span class="now" style="left:${e(this.nowMinute)}"></span>`:b}
      </div>
      <div class="axis" aria-hidden="true">
        ${ai.map(t=>v`<span
              class=${t===0?`first`:t===24?`last`:``}
              style="left:${e(t*60)}"
              >${t}</span
            >`)}
      </div>
    `}};I([w({attribute:!1})],oi.prototype,`blocks`,void 0),I([w({type:Number})],oi.prototype,`nowMinute`,void 0),I([w({type:String})],oi.prototype,`color`,void 0),I([w({type:String})],oi.prototype,`label`,void 0),oi=I([C(`rs-day-timeline`)],oi),S(),E(),L();var si=[`monday`,`tuesday`,`wednesday`,`thursday`,`friday`,`saturday`,`sunday`],ci={heat:{label:`schedule.preheat_label`,sub:`detail.schedule.preheat_sub`,hint:`schedule.preheat_hint`},cool:{label:`schedule.precool_label`,sub:`detail.schedule.precool_sub`,hint:`schedule.precool_hint`},both:{label:`schedule.preheat_precool_label`,sub:`detail.schedule.preheat_precool_sub`,hint:`schedule.preheat_precool_hint`}},V=class extends $n{constructor(...e){super(...e),this.schedules=[],this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.climateMode=`auto`,this.scheduleTempWarnings=[],this.preheatEnabled=!0,this.preheatSides=``,this.followDeviceSetpoint=!1,this.deviceOverrideHold=null,this.priceShift=0,this.priceConfigured=!1,this.touEnabled=!1,this.touStore=!1,this.scheduleOffAction=`eco`,this.presenceAwayAction=`eco`,this.presenceActive=!1,this.occupancyEco=!1,this.roomName=``,this._creating=!1,this._week=null,this._now=Wr(void 0),this._weekKey=``,this._kind=`climate`}set scheduleSelectorEntity(e){this.selectorEntity=e}get scheduleSelectorEntity(){return this.selectorEntity}set activeScheduleIndex(e){this.activeIndex=e}get activeScheduleIndex(){return this.activeIndex}connectedCallback(){super.connectedCallback(),this._tick(),this._clock=setInterval(()=>this._tick(),6e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clock),this._weekKey=``}_tick(){this._now=Wr(this.hass?.config?.time_zone)}willUpdate(e){super.willUpdate(e),e.has(`hass`)&&!e.get(`hass`)&&this._tick()}updated(e){super.updated(e),this._loadWeek()}_loadWeek(){if(this.editing||!this.hass)return;let e=this.schedules.findIndex((e,t)=>this._getScheduleState(t,this.schedules.length)===`active`),t=e>=0?this.schedules[e].entity_id:``,n=t?this.hass.states[t]:void 0,r=n&&n.state!==`unavailable`?`${t}|${n.last_updated}`:``;r!==this._weekKey&&(this._weekKey=r,r?Xr(this.hass,t).then(e=>{this._weekKey===r&&(this._week=e)},()=>{this._weekKey===r&&(this._week=null)}):this._week=null)}static{this.styles=[$n.sharedStyles,er,l`
      .inline-warning.in-list {
        margin: 0 16px 8px;
      }

      /* The edit button needs room: on phones it moves to a second line instead of the name. */
      .schedule-row {
        flex-wrap: wrap;
      }

      .schedule-row .schedule-name {
        flex: 1 1 140px;
      }

      .schedule-row ha-button {
        flex: none;
        margin-left: auto;
      }

      .create-row {
        margin: 0 -16px 8px;
      }
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=this.schedules.length>=2,n=j(this.hass),r=e=>P(e,this.hass,0,1),i=(e,t)=>this.climateMode===`auto`?`${r(e)}–${r(t)}\u00a0${n}`:`${r(this.climateMode===`cool_only`?t:e)}\u00a0${n}`,a=e=>t=>this._onEditClick(t,e);return v`
      ${this.schedules.length>0?this.schedules.map((n,r)=>{let i=this._getScheduleState(r,this.schedules.length),o=this._getFriendlyName(n.entity_id);return v`
                <rs-list-row
                  clickable
                  chevron
                  icon="mdi:calendar-clock"
                  icon-label=${D(`detail.more_info`,e)}
                  .iconColor=${i===`active`?`var(--primary-color)`:``}
                  .heading=${t?`${r+1} · ${o}`:o}
                  .secondary=${[this._getStatusText(r,i),this._usage(n.entity_id)].filter(Boolean).join(` · `)}
                  @row-click=${a(`schedule`)}
                  @icon-click=${()=>this._openEntityInfo(n.entity_id)}
                  >${i===`active`?this._renderToday():b}</rs-list-row
                >
                ${this._renderRejectedTempWarning(i,!0)}
              `}):v`<rs-list-row
              clickable
              plain-icon
              variant="primary"
              icon="mdi:plus"
              .heading=${D(`detail.schedule.add`,e)}
              .secondary=${D(`schedule.no_schedules`,e)}
              @row-click=${a(`schedule`)}
            ></rs-list-row>`}
      ${this.scheduleSelectorEntity?v`<rs-list-row
              clickable
              chevron
              icon="mdi:swap-horizontal-circle-outline"
              icon-label=${D(`detail.more_info`,e)}
              .heading=${this._getFriendlyName(this.scheduleSelectorEntity)}
              .secondary=${D(`schedule.view_selector_prefix`,e).replace(/:\s*$/,``)}
              .value=${this.selectorStateText()}
              @row-click=${a(`schedule`)}
              @icon-click=${()=>this._openEntityInfo(this.scheduleSelectorEntity)}
            ></rs-list-row>`:b}
      <rs-list-row
        clickable
        chevron
        icon="mdi:sofa"
        .heading=${D(`override.comfort`,e)}
        .secondary=${this._comfortSub()}
        .value=${i(this.comfortHeat,this.comfortCool)}
        @row-click=${a(`temperatures`)}
      ></rs-list-row>
      <rs-list-row
        clickable
        chevron
        icon="mdi:leaf"
        .heading=${D(`override.eco`,e)}
        .secondary=${this._ecoSub()}
        .value=${i(this.ecoHeat,this.ecoCool)}
        @row-click=${a(`temperatures`)}
      ></rs-list-row>
      ${this.preheatSides?v`<rs-list-row
              switch
              wrap
              icon="mdi:clock-fast"
              .heading=${D(ci[this.preheatSides].label,e)}
              .secondary=${D(ci[this.preheatSides].sub,e)}
              .checked=${this.preheatEnabled}
              @toggle-changed=${e=>this._fireValue(`preheat-changed`,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${D(ci[this.preheatSides].hint,e)}
              ></rs-info-icon>
            </rs-list-row>`:b}
      <rs-list-row
        switch
        wrap
        icon="mdi:gesture-tap"
        .heading=${D(`schedule.follow_device_setpoint_label`,e)}
        .secondary=${this._followSub(e)}
        .checked=${this.followDeviceSetpoint}
        @toggle-changed=${e=>this._fireValue(`follow-device-setpoint-changed`,e.detail)}
      >
        <rs-info-icon
          slot="end"
          .text=${D(`schedule.follow_device_setpoint_hint`,e)}
        ></rs-info-icon>
      </rs-list-row>
      ${this.priceConfigured||this.touEnabled?v`<rs-list-row
              clickable
              chevron
              icon="mdi:cash-clock"
              .heading=${D(`schedule.price_shift_label`,e)}
              .secondary=${D(`detail.schedule.price_sub`,e)}
              .value=${this.touEnabled?D(this.touStore?`detail.energy.store_label`:`schedule.price_shift_off`,e):this.priceShift>0?rr(this.priceShift,this.hass):D(`schedule.price_shift_off`,e)}
              @row-click=${a(`price`)}
            ></rs-list-row>`:b}
    `}_renderToday(){if(!this._week)return b;let e=this.hass.language,t=this._week[this._now.day]??[],n=fr(t);return v`<rs-day-timeline
      slot="secondary"
      .blocks=${t}
      .nowMinute=${this._now.minute}
      .color=${this.climateMode===`cool_only`?`var(--rs-cool)`:`var(--rs-heat)`}
      .label=${n?D(`schedule.today_blocks`,e,{times:n}):D(`schedule.today_none`,e)}
    ></rs-day-timeline>`}_comfortSub(){let e=this.hass.language;return this.schedules.length?D(`detail.schedule.comfort_sub`,e):D(this.presenceActive?`detail.schedule.comfort_sub_home`:`detail.schedule.comfort_sub_always`,e)}_ecoSub(){let e=this.hass.language,t=[];return this.schedules.length&&this.scheduleOffAction===`eco`&&t.push(D(`detail.schedule.when_schedule_off`,e)),this.presenceActive&&this.presenceAwayAction===`eco`&&t.push(D(`detail.schedule.when_away`,e)),this.occupancyEco&&t.push(D(`detail.schedule.when_empty`,e)),t.length?D(`detail.schedule.eco_sub`,e,{when:new Intl.ListFormat(O,{type:`disjunction`}).format(t)}):D(`detail.schedule.eco_sub_manual`,e)}_followSub(e){return this.deviceOverrideHold==null?D(this.schedules.length?`detail.schedule.follow_sub`:`detail.schedule.follow_sub_no_schedule`,e):this.deviceOverrideHold===0?D(`detail.schedule.follow_sub_perm`,e):D(`detail.schedule.follow_sub_hold`,e,{time:Mt(this.deviceOverrideHold/60,e)})}_onEditClick(e,t){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{detail:{part:t},bubbles:!0,composed:!0}))}_fireValue(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{value:t},bubbles:!0,composed:!0}))}_renderEditMode(){let e=this.hass.language;return v`
      ${this._renderScheduleList()} ${this._renderAddSource()}
      ${this._renderSelectorSection(this.schedules.length,D(`schedule.selector_label`,e),``,D(`schedule.selector_warning`,e),e=>this._onSelectorEntityChange(e))}
    `}_renderAddSource(){let e=this.hass.language,t=new Set(this.schedules.map(e=>e.entity_id));return v`
      ${Jr(this.hass)?this._renderCreate():b}
      ${this._renderAddRow(D(`schedule_editor.add_existing`,e),this._getAvailableEntities(t),e=>this._addSchedule(e))}
    `}_renderCreate(){let e=this.hass.language;return this._creating?v`<rs-schedule-create
      .hass=${this.hass}
      .defaultName=${this.roomName}
      @create-cancelled=${()=>this._creating=!1}
      @schedule-created=${e=>{this._creating=!1,this._emitSchedules([...this.schedules,{entity_id:e.detail.entityId}]),this._openEditor(e.detail.entityId)}}
    ></rs-schedule-create>`:v`<rs-list-row
        class="create-row"
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`schedule_editor.create`,e)}
        @row-click=${this._startCreate}
      ></rs-list-row>`}_startCreate(){this._creating=!0}_renderEditorButton(e){let t=this.hass.language,n=Jr(this.hass)&&qr(this.hass,e);return this.hass.states[e]?v`<ha-button appearance="outlined" @click=${()=>this._openEditor(e)}>
      <ha-icon slot="start" .icon=${n?`mdi:pencil`:`mdi:eye-outline`}></ha-icon>
      ${D(n?`schedule_editor.edit`:`schedule_editor.view`,t)}
    </ha-button>`:b}_openEditor(e){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderScheduleList(){let e=this.hass.language,t=this.schedules.length;return t===0?v`<div class="no-schedules">${D(`schedule.no_schedules`,e)}</div>`:v`
      <div class="schedule-list">
        ${this.schedules.map((e,n)=>{let r=this._getScheduleState(n,t);return v`
            <div class="schedule-row ${r}">
              ${t>=2?v`<span class="schedule-number">${n+1}</span>`:b}
              <span class="schedule-status-dot"></span>
              <span class="schedule-name">${this._getFriendlyName(e.entity_id)}</span>
              <span class="schedule-status"
                >${[this._getStatusText(n,r),this._usage(e.entity_id)].filter(Boolean).join(` · `)}</span
              >
              ${this._renderEditorButton(e.entity_id)}
              ${this._renderScheduleControls(n,t,(e,t)=>this._moveSchedule(e,t),e=>this._removeSchedule(e),this._getFriendlyName(e.entity_id))}
            </div>
            ${this._renderRejectedTempWarning(r)}
          `})}
      </div>
    `}_renderRejectedTempWarning(e,t=!1){if(e!==`active`)return b;let n=this.scheduleTempWarnings??[];if(n.length===0)return b;let r=sn(5,35,this.hass);return v`
      <div class="inline-warning ${t?`in-list`:``}">
        <ha-icon icon="mdi:alert-outline"></ha-icon>
        ${D(`schedule.block_temp_rejected`,this.hass.language,{values:n.map(e=>this._formatWarning(e)).join(`, `),min:r.min,max:r.max,unit:j(this.hass)})}
      </div>
    `}_formatWarning(e){let t=si.indexOf(e.day),n=e.from.slice(0,5);if(t>=0){let e=new Date(Date.UTC(2024,0,1+t));n=`${new Intl.DateTimeFormat(O,{weekday:`short`,timeZone:`UTC`}).format(e)} ${n}`}return`${e.value} (${n})`}_readBlockTemps(e){let t=this.hass?.states?.[this.schedules[e].entity_id]?.attributes??{},n=e=>e!=null&&cn(e,this.hass)?e:void 0;return{blockTemp:n(t.temperature),heatTemp:n(t.heat_temperature),coolTemp:n(t.cool_temperature)}}_getStatusText(e,t){let n=this.hass.language;if(t===`unreachable`)return D(`schedule.state_unreachable`,n);if(t===`inactive`)return D(`schedule.state_inactive`,n);let r=this.schedules[e],i=this.hass?.states?.[r.entity_id];if(!i)return D(`schedule.state_active`,n);let a=j(this.hass),o=e=>k(e,0,1),s=e=>P(e,this.hass,0,1),c=(e,t)=>this.climateMode===`auto`?`${e}–${t}\u00a0${a}`:`${this.climateMode===`cool_only`?t:e}\u00a0${a}`;if(i.state===`on`){let{blockTemp:t,heatTemp:r,coolTemp:i}=this._readBlockTemps(e);return t==null?r!=null||i!=null?D(`schedule.from_schedule`,n,{temp:c(r==null?s(this.comfortHeat):o(r),i==null?s(this.comfortCool):o(i))}):D(`schedule.fallback`,n,{temp:c(s(this.comfortHeat),s(this.comfortCool))}):D(`schedule.from_schedule`,n,{temp:`${o(t)}\u00a0${a}`})}return this.scheduleOffAction===`off`?D(`schedule.off_detail`,n):D(`schedule.eco_detail`,n,{temp:c(s(this.ecoHeat),s(this.ecoCool))})}_addSchedule(e){this._emitSchedules([...this.schedules,{entity_id:e}])}_removeSchedule(e){this._emitSchedules(this.schedules.filter((t,n)=>n!==e))}_moveSchedule(e,t){let n=e+t;if(n<0||n>=this.schedules.length)return;let r=[...this.schedules];[r[e],r[n]]=[r[n],r[e]],this._emitSchedules(r)}_emitSchedules(e){this.dispatchEvent(new CustomEvent(`schedules-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_onSelectorEntityChange(e){this.dispatchEvent(new CustomEvent(`schedule-selector-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],V.prototype,`schedules`,void 0),I([w({type:String})],V.prototype,`scheduleSelectorEntity`,null),I([w({type:Number})],V.prototype,`activeScheduleIndex`,null),I([w({type:Number})],V.prototype,`comfortHeat`,void 0),I([w({type:Number})],V.prototype,`comfortCool`,void 0),I([w({type:Number})],V.prototype,`ecoHeat`,void 0),I([w({type:Number})],V.prototype,`ecoCool`,void 0),I([w({type:String})],V.prototype,`climateMode`,void 0),I([w({attribute:!1})],V.prototype,`scheduleTempWarnings`,void 0),I([w({type:Boolean})],V.prototype,`preheatEnabled`,void 0),I([w({type:String})],V.prototype,`preheatSides`,void 0),I([w({type:Boolean})],V.prototype,`followDeviceSetpoint`,void 0),I([w({type:Number})],V.prototype,`deviceOverrideHold`,void 0),I([w({type:Number})],V.prototype,`priceShift`,void 0),I([w({type:Boolean})],V.prototype,`priceConfigured`,void 0),I([w({type:Boolean})],V.prototype,`touEnabled`,void 0),I([w({type:Boolean})],V.prototype,`touStore`,void 0),I([w({type:String})],V.prototype,`scheduleOffAction`,void 0),I([w({type:String})],V.prototype,`presenceAwayAction`,void 0),I([w({type:Boolean})],V.prototype,`presenceActive`,void 0),I([w({type:Boolean})],V.prototype,`occupancyEco`,void 0),I([w({type:String})],V.prototype,`roomName`,void 0),I([T()],V.prototype,`_creating`,void 0),I([T()],V.prototype,`_week`,void 0),I([T()],V.prototype,`_now`,void 0),V=I([C(`rs-schedule-settings`)],V),S();var li=l`
  .temp-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--rs-space-3);
    margin-top: var(--rs-space-3);
    font-size: var(--rs-font-md);
  }

  .temp-row > span {
    display: inline-flex;
    align-items: center;
    gap: var(--rs-space-2);
    flex: 1 1 auto;
    min-width: 0;
    line-height: 1.3;
  }

  .temp-row rs-stepper {
    flex: none;
  }

  .temp-row ha-icon {
    --mdc-icon-size: 18px;
    flex: none;
  }

  .temp-row.heat ha-icon {
    color: var(--rs-heat);
  }

  .temp-row.cool ha-icon {
    color: var(--rs-cool);
  }
`;S(),E(),L();var ui=class extends x{constructor(...e){super(...e),this.value=0,this.min=-1/0,this.max=1/0,this.step=1,this.label=``,this.display=``,this.disabled=!1,this.language=``}static{this.styles=[F,l`
      :host {
        display: inline-flex;
      }

      .stepper {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--rs-border);
        border-radius: calc(var(--rs-touch) / 2);
      }

      button {
        width: var(--rs-touch);
        height: var(--rs-touch);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: none;
        border-radius: 50%;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        touch-action: manipulation;
        --mdc-icon-size: 20px;
      }

      button:hover:not(:disabled):not([aria-disabled="true"]) {
        background: var(--rs-fill);
      }

      button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
      }

      button:disabled,
      button[aria-disabled="true"] {
        opacity: 0.35;
        cursor: default;
      }

      output {
        min-width: 64px;
        text-align: center;
        font-size: var(--rs-font-md);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
    `]}get _atMin(){return this.value-this.step<this.min-1e-9}get _atMax(){return this.value+this.step>this.max+1e-9}render(){let e=this.language||bt();return v`<div class="stepper" role="group" aria-label=${this.label}>
      <button
        type="button"
        aria-label=${D(`common.decrease`,e)}
        aria-disabled=${this._atMin?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${()=>this._step(-1)}
      >
        <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
      </button>
      <output aria-live="polite">${this.display||String(this.value)}</output>
      <button
        type="button"
        aria-label=${D(`common.increase`,e)}
        aria-disabled=${this._atMax?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${()=>this._step(1)}
      >
        <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
      </button>
    </div>`}_step(e){if(this.disabled||(e<0?this._atMin:this._atMax))return;let t=this.value+e*this.step,n=Number((Math.round(t/this.step)*this.step).toFixed(2)),r=Math.min(this.max,Math.max(this.min,n));r!==this.value&&this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:r},bubbles:!0}))}};I([w({type:Number})],ui.prototype,`value`,void 0),I([w({type:Number})],ui.prototype,`min`,void 0),I([w({type:Number})],ui.prototype,`max`,void 0),I([w({type:Number})],ui.prototype,`step`,void 0),I([w({type:String})],ui.prototype,`label`,void 0),I([w({type:String})],ui.prototype,`display`,void 0),I([w({type:Boolean,reflect:!0})],ui.prototype,`disabled`,void 0),I([w({type:String})],ui.prototype,`language`,void 0),ui=I([C(`rs-stepper`)],ui),S();function di(e){let{hass:t,side:n,label:r}=e,i=en(t)?1:.5,a=Math.round(M(e.celsius,t)/i)*i;return v`<div class="temp-row ${n}">
    <span
      ><ha-icon icon=${n===`heat`?`mdi:fire`:`mdi:snowflake`} aria-hidden="true"></ha-icon
      >${r}</span
    >
    <rs-stepper
      .language=${t.language}
      .label=${e.ariaLabel||r}
      .value=${a}
      .min=${Math.ceil(M(5,t))}
      .max=${Math.floor(M(35,t))}
      .step=${i}
      .display=${`${k(a,0,1)}\u00a0${j(t)}`}
      @value-changed=${n=>e.onChange(nn(n.detail.value,t))}
    ></rs-stepper>
  </div>`}S(),E(),L();var fi=class extends x{constructor(...e){super(...e),this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.climateMode=`auto`,this._onComfortHeat=e=>{this._fire(`comfort-heat-changed`,e),this.comfortCool<e&&this._fire(`comfort-cool-changed`,e)},this._onComfortCool=e=>{this._fire(`comfort-cool-changed`,e),this.comfortHeat>e&&this._fire(`comfort-heat-changed`,e)},this._onEcoHeat=e=>{this._fire(`eco-heat-changed`,e),this.ecoCool<e&&this._fire(`eco-cool-changed`,e)},this._onEcoCool=e=>{this._fire(`eco-cool-changed`,e),this.ecoHeat>e&&this._fire(`eco-heat-changed`,e)}}static{this.styles=[F,li,l`
      :host {
        display: block;
      }

      .level + .level {
        margin-top: var(--rs-space-5);
      }

      .level-title {
        display: flex;
        align-items: center;
        gap: var(--rs-space-1);
        margin: 0;
        font-size: var(--rs-font-md);
        font-weight: 500;
      }
    `]}render(){let e=this.hass.language,t=this.climateMode!==`cool_only`,n=this.climateMode!==`heat_only`,r=(r,i,a,o,s,c)=>{let l=(t,n,i,a)=>{let o=D(n,e);return di({hass:this.hass,side:t,label:o,ariaLabel:`${r}, ${o}`,celsius:i,onChange:a})};return v`<section class="level">
        <h4 class="level-title">${r}<rs-info-icon .text=${i}></rs-info-icon></h4>
        ${t?l(`heat`,`schedule_editor.heat_below`,a,s):b}
        ${n?l(`cool`,`schedule_editor.cool_above`,o,c):b}
      </section>`};return v`
      ${r(D(`schedule.column_comfort`,e),D(`schedule.comfort_hint`,e),this.comfortHeat,this.comfortCool,this._onComfortHeat,this._onComfortCool)}
      ${r(D(`schedule.column_eco`,e),D(`schedule.eco_hint`,e),this.ecoHeat,this.ecoCool,this._onEcoHeat,this._onEcoCool)}
    `}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{value:t},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],fi.prototype,`hass`,void 0),I([w({type:Number})],fi.prototype,`comfortHeat`,void 0),I([w({type:Number})],fi.prototype,`comfortCool`,void 0),I([w({type:Number})],fi.prototype,`ecoHeat`,void 0),I([w({type:Number})],fi.prototype,`ecoCool`,void 0),I([w({type:String})],fi.prototype,`climateMode`,void 0),fi=I([C(`rs-target-temps`)],fi);var pi=[`name`,`tier`,`edge`,`action`,`heat`,`cool`,`until`,`minutes`,`clock`,`days`,`between`];function mi(e){return{id:e.id,rule_id:e.rule_id,enabled:e.enabled??!0}}function hi(e,t){let n=Object.entries(t).filter(([e,t])=>pi.includes(e)&&t!==void 0);return{...mi(e),definition:Object.fromEntries(n)}}function gi(e){return e.definition?hi(e,e.definition):mi(e)}function _i(e){return e.map(gi)}S(),E(),L();var vi,yi=[`peak`,`mid`,`off`,`ultra_low`],bi=`any`,xi=`__new__`,Si=[`set`,`raise`,`lower`,`arrive`,`change_mode`],Ci=[`tier_window`,`minutes`,`clock`],wi=[`fan_only`,`off`,`dry`,`device_auto`,`auto`,`heat_only`,`cool_only`],Ti=[{value:`monday`,abbr:`Mo`,key:`mon`},{value:`tuesday`,abbr:`Tu`,key:`tue`},{value:`wednesday`,abbr:`We`,key:`wed`},{value:`thursday`,abbr:`Th`,key:`thu`},{value:`friday`,abbr:`Fr`,key:`fri`},{value:`saturday`,abbr:`Sa`,key:`sat`},{value:`sunday`,abbr:`Su`,key:`sun`}],Ei=`M10,6L8.59,7.41L13.17,12L8.59,16.59L10,18L16,12L10,6Z`,Di=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,Oi=`M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z`,ki=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`;function Ai(){return self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`}var ji=class extends x{static{vi=this}constructor(...e){super(...e),this.editing=!1,this.scheduleEnabled=!1,this.rows=[],this.rules=[],this.extraTiers=[],this.allRooms={},this.areaId=``,this._expanded={},this._pending={},this._drafts=[]}get _allRows(){return[...this.rows,...this._drafts]}static{this.styles=[er,l`
      .view-body {
        cursor: pointer;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 4px 12px 8px;
      }

      .hint {
        color: var(--secondary-text-color);
        font-size: 0.85em;
        margin: 4px 0;
      }
      .row-card {
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 2px 12px 10px;
        margin: 8px 0;
      }
      .row-head {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .row-summary {
        flex: 1;
        min-width: 0;
        cursor: pointer;
        overflow-wrap: anywhere;
        line-height: 1.45;
      }
      .row-name {
        font-weight: 500;
      }
      .row-item {
        padding: 6px 10px;
        border-radius: 10px;
      }
      .row-item:hover {
        background: var(--rs-fill);
      }
      .row-item.off .row-summary {
        opacity: 0.5;
      }
      .missing {
        color: var(--error-color);
        font-size: 0.9em;
      }
      .anchor-grid,
      .end-grid,
      .temp-grid,
      .between-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 6px;
      }
      .temp-side ha-select,
      .anchor-grid ha-select,
      .end-grid ha-select {
        width: 100%;
      }
      .day-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 4px 0;
      }
      .day-chip {
        display: flex;
        align-items: center;
        gap: 4px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        padding: 2px 8px;
        font-size: 0.85em;
        cursor: pointer;
      }
      .row-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
      }
      .row-enabled {
        display: flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
      }
      .foot-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .usage-hint,
      .save-hint {
        color: var(--secondary-text-color);
        font-size: 0.85em;
      }
      .picker {
        margin-top: 12px;
      }
      .picker ha-select {
        width: 100%;
      }
    `]}connectedCallback(){super.connectedCallback(),customElements.get(`ha-combo-box`)||customElements.whenDefined(`ha-combo-box`).then(()=>this.requestUpdate())}render(){let e=this.hass.language;return this.editing?v`
      <rs-list-row
        switch
        .heading=${D(`tou.schedule_enabled_label`,e)}
        .checked=${this.scheduleEnabled}
        @toggle-changed=${e=>this._emit(`tou_schedule_enabled`,e.detail)}
      ></rs-list-row>
      <div class="hint">${D(`tou.schedule_hint`,e)}</div>
      ${this.scheduleEnabled?v`
              ${this._allRows.map(t=>this._renderRowEditor(t,e))}
              ${this._allRows.length>1?v`<div class="hint">${D(`tou.row_priority_note`,e)}</div>`:b}
              <div class="picker">
                <ha-select
                  .value=${``}
                  .label=${D(`tou.pick_rule`,e)}
                  .options=${[{value:xi,label:D(`tou.new_rule`,e)},...this.rules.map(e=>({value:e.id,label:e.name||e.id}))]}
                  @selected=${e=>{let t=R(e);t&&(t===xi?this._addNewRule():this._addFromRule(t),requestAnimationFrame(()=>{e.target.value=``}))}}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                ></ha-select>
                <div class="hint">${D(`tou.pick_rule_hint`,e)}</div>
              </div>
            `:b}
    `:this.rows.length===0?v`<div class="view-body" @click=${this._fireEdit}>
          <div class="hint">${D(`tou.schedule_empty`,e)}</div>
        </div>`:v`<div class="view-body" @click=${this._fireEdit}>
        ${this.rows.map(t=>this._renderViewRow(t,e))}
        ${this.scheduleEnabled?b:v`<div class="hint">${D(`tou.schedule_off_hint`,e)}</div>`}
      </div>`}_fireEdit(){this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_renderViewRow(e,t){let n=this._defOf(e);return n?v`
      <div class="row-item ${e.enabled?``:`off`}">
        <div class="row-summary">
          ${n.name?v`<span class="row-name">${n.name}</span> · `:b}${this._summarize(n,t)}
        </div>
      </div>
    `:v`<div class="row-item off">
        <div class="row-summary missing">${D(`tou.rule_missing`,t)}</div>
      </div>`}_renderRowEditor(e,t){let n=!!this._expanded[e.id],r=this._defOf(e),i=this._isSavedRow(e.id),a=this.rows.findIndex(t=>t.id===e.id),o=v`
      <div class="row-head">
        <ha-icon-button
          .path=${n?Di:Ei}
          .label=${D(`tou.schedule_title`,t)}
          @click=${()=>this._toggleExpanded(e.id)}
        ></ha-icon-button>
        <div class="row-summary" @click=${()=>this._toggleExpanded(e.id)}>
          ${r?v`${r.name?v`<span class="row-name">${r.name}</span> · `:b}${this._summarize(r,t)}`:v`<span class="missing">${D(`tou.rule_missing`,t)}</span>`}
        </div>
        ${i?v`
                <ha-icon-button
                  .path=${Oi}
                  .label=${D(`tou.row_up`,t)}
                  .disabled=${a<=0}
                  @click=${()=>this._moveRow(e.id,-1)}
                ></ha-icon-button>
                <ha-icon-button
                  .path=${Di}
                  .label=${D(`tou.row_down`,t)}
                  .disabled=${a<0||a>=this.rows.length-1}
                  @click=${()=>this._moveRow(e.id,1)}
                ></ha-icon-button>
              `:b}
        <ha-icon-button
          .path=${ki}
          .label=${D(`tou.override_delete`,t)}
          @click=${()=>this._removeRowById(e.id)}
        ></ha-icon-button>
      </div>
    `;if(!n)return v`<div class="row-card">${o}</div>`;if(!r)return v`<div class="row-card">
        ${o}
        <div class="missing">${D(`tou.rule_missing`,t)}</div>
      </div>`;let s=this._usageCount(e.rule_id),c=r.action===`raise`||r.action===`lower`,l=r.action===`change_mode`,u=t=>this._updateDef(e.id,t),d=sn(5,35,this.hass),f=e=>l?D(`tou.override_side.${e}`,t):`${D(`tou.override_side.${e}`,t)}${c?` Δ${j(this.hass)}`:` ${j(this.hass)}`}`;return v`
      <div class="row-card">
        ${o} ${this._renderNameField(e,r,t)}
        <div class="hint">
          ${customElements.get(`ha-combo-box`)?D(`tou.override_name_hint`,t):D(`tou.rename_hint`,t)}
          ${s>1?v`<div class="usage-hint">
                  ${D(`tou.rule_used_in`,t,{count:s})}
                </div>`:b}
        </div>

        <ha-select
          .label=${D(`tou.override_action_label`,t)}
          .value=${r.action}
          .options=${Si.map(e=>({value:e,label:D(`tou.override_action.${e}`,t)}))}
          @selected=${e=>{let t=R(e);t!==null&&(t===`arrive`?u({action:t,until:`tier_window`,clock:``}):t===`change_mode`?u({action:t,heat:`fan_only`,cool:null}):r.action===`change_mode`?u({action:t,heat:null,cool:null}):u({action:t}))}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
          style="width:100%"
        ></ha-select>

        ${r.action===`arrive`?this._renderArriveAnchors(e,r,t):v`
                <div class="anchor-grid">
                  <ha-select
                    .label=${D(`tou.override_tier`,t)}
                    .value=${r.tier}
                    .options=${[{value:bi,label:D(`tou.tier_any`,t)},...this._tierOptions(t)]}
                    @selected=${e=>{let t=R(e);t!==null&&u({tier:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                  <ha-select
                    .label=${D(`tou.override_edge_label`,t)}
                    .value=${r.edge}
                    .options=${[`start`,`end`].map(e=>({value:e,label:D(`tou.override_edge.${e}`,t)}))}
                    @selected=${e=>{let t=R(e);t!==null&&u({edge:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                </div>
              `}

        ${l?this._renderChangeModeGrid(e,r,t,f):v`
                <div class="temp-grid">
          ${[`heat`,`cool`].map(e=>{let n=e===`heat`?r.heat:r.cool,i=n===`comfort`||n===`eco`?n:``,a=t=>u({[e]:t});return c?v`<ha-textfield
                type="number"
                .value=${n==null?``:String(N(n,this.hass))}
                .label=${f(e)}
                min=${d.min}
                max=${d.max}
                step=${on(this.hass)}
                @change=${e=>{let t=e.target.value.trim();if(t===``)a(null);else{let e=parseFloat(t);isNaN(e)||a(rn(e,this.hass))}}}
              ></ha-textfield>`:v`<div class="temp-side">
              <ha-select
                .label=${f(e)}
                .value=${i||`fixed`}
                .options=${[{value:`fixed`,label:D(`tou.value_fixed`,t)},{value:`comfort`,label:D(`tou.value_comfort`,t)},{value:`eco`,label:D(`tou.value_eco`,t)}]}
                @selected=${t=>{let n=R(t);n===`comfort`||n===`eco`?a(n):n===`fixed`&&i&&a(this._roomTarget(e,i))}}
                @closed=${e=>e.stopPropagation()}
                fixedMenuPosition
              ></ha-select>
              ${i?b:v`<ha-textfield
                      type="number"
                      .value=${n==null?``:String(M(n,this.hass))}
                      min=${d.min}
                      max=${d.max}
                      step=${on(this.hass)}
                      @change=${e=>{let t=e.target.value.trim();if(t===``)a(null);else{let e=parseFloat(t);isNaN(e)||a(nn(e,this.hass))}}}
                    ></ha-textfield>`}
            </div>`})}
        </div>
        <div class="hint">${D(`tou.override_sides_hint`,t)}</div>
              `}

        ${r.action===`arrive`?v`
                ${this._isTimeArrive(r)?v`<ha-textfield
                        .value=${r.clock??``}
                        .label=${D(`tou.override_arrive_at`,t)}
                        pattern="[0-9]{1,2}:[0-9]{2}"
                        @change=${e=>u({clock:e.target.value})}
                      ></ha-textfield>`:b}
                <div class="hint">${D(`tou.arrive_model_note`,t)}</div>
              `:v`
                <div class="end-grid">
                  <ha-select
                    .label=${D(`tou.override_until_label`,t)}
                    .value=${r.until}
                    .options=${Ci.map(e=>({value:e,label:D(`tou.override_until.${e}`,t)}))}
                    @selected=${e=>{let t=R(e);t!==null&&u({until:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                  ${r.until===`minutes`?v`<ha-textfield
                          type="number"
                          .value=${String(r.minutes??60)}
                          .label=${D(`tou.override_minutes`,t)}
                          min="5"
                          max="720"
                          step="5"
                          @change=${e=>{let t=parseInt(e.target.value,10);isNaN(t)||u({minutes:t})}}
                        ></ha-textfield>`:r.until===`clock`?v`<ha-textfield
                            .value=${r.clock??``}
                            .label=${D(`tou.override_clock`,t)}
                            pattern="[0-9]{1,2}:[0-9]{2}"
                            @change=${e=>u({clock:e.target.value})}
                          ></ha-textfield>`:b}
                </div>
              `}

        <div>
          <div class="hint">${D(`tou.override_days`,t)}</div>
          <div class="day-row">
            ${Ti.map(e=>v`<label class="day-chip" title=${D(`tou.day.${e.key}`,t)}>
                  <input
                    type="checkbox"
                    .checked=${(r.days??[]).includes(e.value)}
                    @change=${()=>u({days:(r.days??[]).includes(e.value)?(r.days??[]).filter(t=>t!==e.value):[...r.days??[],e.value]})}
                  />
                  <span>${e.abbr}</span>
                </label>`)}
          </div>
          <div class="hint">${D(`tou.override_days_hint`,t)}</div>
          <div class="between-row">
            <ha-textfield
              .value=${r.between?.from??``}
              .label=${D(`tou.override_between_from`,t)}
              pattern="[0-9]{1,2}:[0-9]{2}"
              @change=${e=>{let t=e.target.value,n=r.between?.to??``;u({between:t===``&&n===``?null:{from:t,to:n}})}}
            ></ha-textfield>
            <ha-textfield
              .value=${r.between?.to??``}
              .label=${D(`tou.override_between_to`,t)}
              pattern="[0-9]{1,2}:[0-9]{2}"
              @change=${e=>{let t=e.target.value,n=r.between?.from??``;u({between:n===``&&t===``?null:{from:n,to:t}})}}
            ></ha-textfield>
          </div>
          <div class="hint">${D(`tou.override_between_hint`,t)}</div>
        </div>

        <div class="row-foot">
          <label class="row-enabled">
            <input
              type="checkbox"
              .checked=${e.enabled}
              @change=${t=>this._updateRow(e.id,{enabled:t.target.checked})}
            />
            <span>${D(`tou.override_enabled`,t)}</span>
          </label>
          ${this._pending[e.id]||this._isDraft(e.id)?v`
                  <div class="foot-actions">
                    <div class="save-hint">${D(`tou.save_stage_hint`,t)}</div>
                    <ha-button @click=${()=>this._toggleExpanded(e.id)}>
                      ${D(`tou.save_button`,t)}
                    </ha-button>
                  </div>
                `:b}
        </div>
      </div>
    `}_renderChangeModeGrid(e,t,n,r){let i=t=>this._updateDef(e.id,t);return v`
      <div class="temp-grid">
        ${[`heat`,`cool`].map(e=>{let a=e===`heat`?t.heat:t.cool,o=typeof a==`string`?a:`keep`;return v`<ha-select
            .label=${r(e)}
            .value=${o}
            .options=${[{value:`keep`,label:D(`tou.side_unchanged`,n)},...wi.map(e=>({value:e,label:D(`mode.${e}`,n)}))]}
            @selected=${t=>{let n=R(t);n!==null&&i({[e]:n===`keep`?null:n})}}
            @closed=${e=>e.stopPropagation()}
            fixedMenuPosition
          ></ha-select>`})}
      </div>
      <div class="hint">${D(`tou.change_mode_hint`,n)}</div>
    `}_isTimeArrive(e){return String(e.clock??``).trim()!==``}_renderArriveAnchors(e,t,n){let r=t=>this._updateDef(e.id,t),i=this._isTimeArrive(t),a=e=>{e!==i&&r(e?{until:`clock`,clock:t.clock||`07:00`}:{until:`tier_window`,clock:``})};return v`
      <div class="anchor-grid">
        <ha-select
          .label=${D(`tou.arrive_mode_label`,n)}
          .value=${i?`time`:`coast`}
          .options=${[{value:`coast`,label:D(`tou.arrive_mode.coast`,n)},{value:`time`,label:D(`tou.arrive_mode.time`,n)}]}
          @selected=${e=>{let t=R(e);t!==null&&a(t===`time`)}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
        <ha-select
          .label=${D(i?`tou.charge_during`:`tou.coast_through`,n)}
          .value=${t.tier===bi?``:t.tier}
          .options=${this._tierOptions(n)}
          @selected=${e=>{let t=R(e);t!==null&&r({tier:t})}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
      </div>
    `}_defOf(e){if(this._pending[e.id])return this._pending[e.id];if(e.definition)return e.definition;let t=this.rules.find(t=>t.id===e.rule_id);if(!t)return null;let n={...t};return delete n.id,n}_usageCount(e){return Object.values(this.allRooms).filter(t=>(t.tou_overrides??[]).some(t=>t.rule_id===e)).length}_isDraft(e){return this._drafts.some(t=>t.id===e)}_isSavedRow(e){return this.rows.some(t=>t.id===e)}_stagedDef(e){return this._pending[e.id]?this._pending[e.id]:this._isDraft(e.id)?e.definition??null:null}static _nameMissing(e){return e!==null&&!String(e.name??``).trim()}_tierOptions(e){return[...yi.map(t=>({value:t,label:D(`tou.tier.${t}`,e)})),...this.extraTiers.map(e=>({value:e.id,label:e.name||e.id}))]}_tierLabel(e,t){let n=this.extraTiers.find(t=>t.id===e);return n?n.name||n.id:D(`tou.tier.${e}`,t)}_moveRow(e,t){let n=[...this.rows],r=n.findIndex(t=>t.id===e),i=r+t;if(r<0||i<0||i>=n.length)return;let[a]=n.splice(r,1);n.splice(i,0,a),this._emitRows(n)}_toggleExpanded(e){if(this._expanded[e]){let t=this._allRows.find(t=>t.id===e);if(t&&!this._leaveRow(t))return;this._expanded={...this._expanded,[e]:!1}}else this._expanded={...this._expanded,[e]:!0}}_leaveRow(e){if(!vi._nameMissing(this._stagedDef(e)))return this._saveRow(e),!0;let t=D(this._isDraft(e.id)?`tou.discard_new_rule`:`tou.discard_unnamed`,this.hass.language);return confirm(t)?(this._discardRow(e.id),!0):!1}_saveRow(e){let t=this._pending[e.id];if(this._isDraft(e.id)){let n=this._drafts.find(t=>t.id===e.id);if(!n)return;this._dropPending(e.id),this._drafts=this._drafts.filter(t=>t.id!==e.id),this._emitRows([...this.rows,{...n,definition:t??n.definition}])}else t&&(this._dropPending(e.id),this._emitRows(this.rows.map(n=>n.id===e.id?{...n,definition:t}:n)))}_discardRow(e){this._dropPending(e),this._isDraft(e)?this._drafts=this._drafts.filter(t=>t.id!==e):this._emitRows(this.rows.map(t=>{if(t.id!==e)return t;let n={...t};return delete n.definition,n}))}_dropPending(e){if(this._pending[e]){let t={...this._pending};delete t[e],this._pending=t}}flushPending(){let e=this.hass.language;for(let t of this._allRows){let n=this._pending[t.id]??(this._isDraft(t.id)?t.definition:null);if(n&&vi._nameMissing(n)){let n=D(this._isDraft(t.id)?`tou.discard_new_rule`:`tou.discard_unnamed`,e);if(!confirm(n))return!1}}if(Object.keys(this._pending).length===0&&this._drafts.length===0)return!0;let t=[];for(let e of this._drafts){let n=this._pending[e.id]??e.definition;n&&String(n.name??``).trim()&&t.push({...e,definition:n})}let n=this.rows.map(e=>{let t=this._pending[e.id];if(t&&!String(t.name??``).trim()){let t={...e};return delete t.definition,t}return t?{...e,definition:t}:e});return this._drafts=[],this._pending={},this._emitRows([...n,...t]),!0}_updateRow(e,t){let n=this._allRows.find(t=>t.id===e);if(n&&vi._nameMissing(this._stagedDef(n))){this._leaveRow(n);return}let r=this._pending[e];this._isDraft(e)?(r&&this._dropPending(e),this._drafts=this._drafts.map(n=>n.id===e?{...n,...t,definition:r?{...n.definition,...r}:n.definition}:n)):(r&&this._dropPending(e),this._emitRows(this.rows.map(n=>{if(n.id!==e)return n;let i={...n,...t};return r&&(i.definition=r),i})))}_updateDef(e,t){let n=this._allRows.find(t=>t.id===e);if(!n)return;let r=this._defOf(n);r&&(this._pending={...this._pending,[e]:{...r,...t}})}_onNameChosen(e,t){let n=t.trim();if(!n)return;let r=this._defOf(e);if(r&&n!==r.name){if(!this._pending[e.id]){let t=this.rules.find(e=>e.name===n);if(t&&t.id!==e.rule_id){if(this._isDraft(e.id)){this._drafts=this._drafts.filter(t=>t.id!==e.id),this._emitRows([...this.rows,{id:e.id,rule_id:t.id,enabled:e.enabled}]);return}this._emitRows(this.rows.map(n=>n.id===e.id?{id:n.id,rule_id:t.id,enabled:n.enabled}:n));return}}this._updateDef(e.id,{name:n})}}_renderNameField(e,t,n){return customElements.get(`ha-combo-box`)?v`
        <ha-combo-box
          .label=${D(`tou.override_name`,n)}
          .value=${t.name}
          .items=${this.rules.map(e=>e.name)}
          allow-custom-value
          @value-changed=${t=>this._onNameChosen(e,String(t.detail?.value??``))}
        ></ha-combo-box>
      `:v`
      <ha-textfield
        .value=${t.name}
        .label=${D(`tou.override_name`,n)}
        @change=${t=>this._updateDef(e.id,{name:t.target.value})}
      ></ha-textfield>
    `}_removeRowById(e){let t={...this._expanded};delete t[e],this._expanded=t,this._dropPending(e),this._isDraft(e)?this._drafts=this._drafts.filter(t=>t.id!==e):this._emitRows(this.rows.filter(t=>t.id!==e))}_addFromRule(e){let t=Ai();this._expanded={...this._expanded,[t]:!0},this._emitRows([...this.rows,{id:t,rule_id:e,enabled:!0}])}_addNewRule(){let e=Ai(),t=Ai(),n={name:``,tier:`peak`,edge:`start`,action:`set`,heat:18,cool:null,until:`tier_window`,minutes:60,clock:``,days:[],between:null};this._expanded={...this._expanded,[t]:!0},this._drafts=[...this._drafts,{id:t,rule_id:e,enabled:!0,definition:n}],this.requestUpdate()}_emitRows(e){this._emit(`tou_overrides`,_i(e))}_emit(e,t){this.dispatchEvent(new CustomEvent(`tou-setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}_roomTarget(e,t){let n=this.allRooms?.[this.areaId];if(!n)return null;let r=t===`comfort`?e===`heat`?n.comfort_heat:n.comfort_cool:e===`heat`?n.eco_heat:n.eco_cool;return typeof r==`number`?r:null}_summarize(e,t){let n=e.tier===bi?D(`tou.tier_any`,t):this._tierLabel(e.tier,t),r=D(`tou.override_edge.${e.edge===`end`?`end`:`start`}`,t),i=e.action===`raise`||e.action===`lower`,a=e.action===`change_mode`,o=[];for(let n of[`heat`,`cool`]){let r=e[n];if(r==null)continue;let s=a?D(`mode.${r}`,t):i?`${N(r,this.hass)}${j(this.hass)}`:typeof r==`string`?D(`tou.value_${r}`,t):`${M(r,this.hass)}${j(this.hass)}`;o.push(`${D(`tou.override_side.${n}`,t)} ${s}`)}let s=D(`tou.override_action.${e.action}`,t),c;return c=e.action===`arrive`?this._isTimeArrive(e)?`${D(`tou.override_arrive_by`,t)} ${e.clock}`:D(`tou.arrive_coast_end`,t):e.until===`minutes`?`${D(`tou.override_until.minutes_short`,t)} ${e.minutes??0}`:e.until===`clock`?`${D(`tou.override_until.clock_short`,t)} ${e.clock||`--:--`}`:D(`tou.override_until.tier_window`,t),`${(e.action===`arrive`?[n,s]:[n,r,s]).join(` · `)} · ${o.join(` / `)} · ${c}`}};I([w({attribute:!1})],ji.prototype,`hass`,void 0),I([w({type:Boolean})],ji.prototype,`editing`,void 0),I([w({type:Boolean})],ji.prototype,`scheduleEnabled`,void 0),I([w({type:Array})],ji.prototype,`rows`,void 0),I([w({type:Array})],ji.prototype,`rules`,void 0),I([w({type:Array})],ji.prototype,`extraTiers`,void 0),I([w({type:Object})],ji.prototype,`allRooms`,void 0),I([w({type:String})],ji.prototype,`areaId`,void 0),I([T()],ji.prototype,`_expanded`,void 0),I([T()],ji.prototype,`_pending`,void 0),I([T()],ji.prototype,`_drafts`,void 0),ji=vi=I([C(`rs-tou-rules`)],ji);var Mi={underfloor:2,radiator:1,"":0};function Ni(e){let t=``;for(let n of e){if(n.type!==`trv`)continue;let e=n.heating_system_type??``;(Mi[e]??0)>(Mi[t]??0)&&(t=e)}return t}function Pi(e,t){let n=(e,n)=>{let r=t.states[e]?.attributes?.hvac_modes;return!Array.isArray(r)||r.some(e=>n.includes(e))},r=e.filter(e=>e.type===`trv`),i=e.filter(e=>e.type===`ac`);return{heat:r.length>0||i.some(e=>n(e.entity_id,[`heat`,`heat_cool`,`auto`])),cool:i.some(e=>n(e.entity_id,[`cool`,`heat_cool`,`auto`])),mixed:r.length>0&&i.length>0,fan:i.some(e=>n(e.entity_id,[`fan_only`])),dry:i.some(e=>n(e.entity_id,[`dry`])),auto:i.some(e=>n(e.entity_id,[`auto`]))}}function Fi(e,t,n){if(t.length===0||e===`auto`)return!0;switch(e){case`heat_only`:return n.heat;case`cool_only`:return n.cool;case`off`:return!0;case`fan_only`:return n.fan;case`dry`:return n.dry;case`device_auto`:return n.auto;default:return!1}}function Ii(e,t,n){let r=n??{entity_id:`climate.thermalaccountant_fan_mode`,state:``,attributes:{}};return e.formatEntityAttributeValue?.(r,`fan_mode`,t)||t}S();var Li=l`
  .group {
    display: flex;
    flex-direction: column;
    gap: var(--rs-space-3);
    min-width: 0;
  }

  .group + .group {
    margin-top: var(--rs-space-6);
  }

  .group-title {
    display: flex;
    align-items: center;
    gap: var(--rs-space-1);
    margin: 0;
    /* a group heads its fields, so it is never smaller than their labels (rs-field, 14 px) */
    font-size: var(--rs-font-lg);
    font-weight: 500;
    color: var(--primary-text-color);
  }

  .note {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--secondary-text-color);
  }

  .note.warn {
    display: flex;
    gap: var(--rs-space-2);
    align-items: flex-start;
    color: var(--primary-text-color);
  }

  .note.warn ha-icon {
    --mdc-icon-size: 18px;
    color: var(--rs-warn);
    flex: none;
  }

  .group rs-list-row {
    margin-inline: calc(-1 * var(--rs-form-inline, 16px));
    --rs-list-row-padding: var(--rs-form-inline, 16px);
  }

  ha-entity-picker,
  ha-select,
  ha-textfield {
    width: 100%;
  }
`;function Ri(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e instanceof HTMLElement?e:null}function zi(e){return e.tabIndex<0||e.disabled?!1:typeof e.checkVisibility==`function`?e.checkVisibility({visibilityProperty:!0}):e.getClientRects().length>0}function Bi(e,t){if(e instanceof HTMLElement&&(e.hidden||e.inert))return;e instanceof HTMLElement&&zi(e)&&t.push(e);let n;if(e instanceof HTMLSlotElement){let t=e.assignedElements({flatten:!0});n=t.length?t:[...e.children]}else n=[...(e.shadowRoot??e).children];for(let e of n)Bi(e,t)}function Vi(e){let t=[];for(let n of[...(e.shadowRoot??e).children])Bi(n,t);return t}S(),E(),L();var Hi=[],Ui=class extends x{constructor(...e){super(...e),this.open=!1,this.heading=``,this.icon=``,this.hasInfo=!1,this.sheet=!1,this.compact=!1,this.error=``,this._infoExpanded=!1,this._opener=null,this._onKeyDown=e=>{e.key===`Escape`&&this.open&&Hi[Hi.length-1]===this&&(e.stopPropagation(),this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this._onKeyDown)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this._onKeyDown),this._unstack(),this._restoreFocus()}willUpdate(e){e.has(`open`)&&this.open&&!this._opener&&(this._opener=Ri())}updated(e){e.has(`open`)&&(this.open?(Hi.includes(this)||Hi.push(this),this._focusClose()):(this._unstack(),this._restoreFocus()))}_unstack(){let e=Hi.indexOf(this);e>=0&&Hi.splice(e,1)}async _focusClose(){let e=this.renderRoot.querySelector(`.close-btn`);e&&(await e.updateComplete,e.focusQuietly())}_restoreFocus(){let e=this._opener;this._opener=null,e?.isConnected&&e.focus()}_wrap(e){let t=this.renderRoot.querySelector(`.dialog`);if(!t)return;let n=Vi(t),r=e?n[0]:n[n.length-1];r?r.focus():this._focusClose()}static{this.styles=[F,On,l`
      :host {
        display: contents;
      }

      .backdrop {
        position: fixed;
        inset: 0;
        z-index: 1000;
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(2px);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 32px 16px;
        box-sizing: border-box;
        overflow-y: auto;
        animation: fade-in 0.18s ease-out;
      }

      @media (max-width: 600px) {
        .backdrop {
          padding: 0;
          align-items: stretch;
        }
      }

      .dialog {
        background: var(--rs-surface);
        color: var(--primary-text-color);
        border-radius: 14px;
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.5);
        width: 100%;
        max-width: 760px;
        display: flex;
        flex-direction: column;
        max-height: calc(100vh - 64px);
        animation: pop-in 0.18s ease-out;
      }

      @media (min-width: 1400px) {
        .dialog {
          max-width: 880px;
        }
      }

      @media (min-width: 601px) {
        :host([compact]) .dialog {
          max-width: 480px;
        }
      }

      @media (max-width: 600px) {
        .dialog {
          max-width: 100%;
          max-height: 100vh;
          border-radius: 0;
        }
      }

      @media (max-width: 600px) {
        :host([sheet]) .backdrop {
          align-items: flex-end;
        }
        :host([sheet]) .dialog {
          max-height: 88vh;
          border-radius: 14px 14px 0 0;
          padding-bottom: env(safe-area-inset-bottom);
          animation: sheet-in 0.2s ease-out;
        }
      }

      @keyframes sheet-in {
        from {
          transform: translateY(24px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .backdrop,
        .dialog,
        :host([sheet]) .dialog {
          animation: none;
        }
      }

      .dialog-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 18px 24px;
        border-bottom: 1px solid var(--rs-border);
      }

      .dialog-icon {
        --mdc-icon-size: 20px;
        opacity: 0.7;
        flex-shrink: 0;
        margin-right: 8px;
      }

      .dialog-title {
        flex: 1;
        font-size: 16px;
        font-weight: 500;
        margin: 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .info-btn,
      .close-btn {
        --rs-icon-button-color: var(--secondary-text-color);
      }

      .info-btn.active {
        --rs-icon-button-color: var(--primary-color);
        --rs-icon-button-background: color-mix(in srgb, var(--primary-color) 12%, transparent);
      }

      .close-btn {
        margin: -8px -12px -8px 0;
      }

      .guard {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        opacity: 0;
      }

      .dialog-body {
        flex: 1;
        overflow-y: auto;
        padding: 20px 24px 24px;
      }

      .dialog-body ::slotted(*) {
        display: block;
      }

      .info-panel {
        margin-bottom: 16px;
        padding: 12px 14px;
        background: var(--rs-fill-primary);
        border: 1px solid color-mix(in srgb, var(--primary-color) 25%, transparent);
        border-radius: 10px;
        font-size: 13px;
        line-height: 1.6;
        color: var(--primary-text-color);
        animation: info-fade 0.18s ease-out;
      }

      .info-panel ::slotted(*) {
        display: block;
      }

      @keyframes fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      @keyframes pop-in {
        from {
          opacity: 0;
          transform: scale(0.97);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes info-fade {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `]}render(){if(!this.open)return b;let e=bt();return v`
      <div class="backdrop" @click=${this._onBackdropClick}>
        <span class="guard" tabindex="0" @focus=${()=>this._wrap(!1)}></span>
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="title"
          @click=${e=>e.stopPropagation()}
        >
          <div class="dialog-header">
            ${this.icon?v`<ha-icon class="dialog-icon" icon=${this.icon}></ha-icon>`:b}
            <h3 class="dialog-title" id="title">${this.heading}</h3>
            ${this.hasInfo?v`<rs-icon-button
                    class="info-btn ${this._infoExpanded?`active`:``}"
                    size="sm"
                    icon="mdi:information-outline"
                    .label=${D(`common.help`,e)}
                    .pressed=${this._infoExpanded}
                    @click=${this._toggleInfo}
                  ></rs-icon-button>`:b}
            <rs-icon-button
              class="close-btn"
              size="sm"
              icon="mdi:close"
              .label=${D(`common.close`,e)}
              @click=${this._close}
            ></rs-icon-button>
          </div>
          <div class="dialog-body">
            ${this.error?v`<p class="rs-alert" role="alert">${this.error}</p>`:b}
            ${this.hasInfo&&this._infoExpanded?v`<div class="info-panel"><slot name="info"></slot></div>`:b}
            <slot></slot>
          </div>
        </div>
        <span class="guard" tabindex="0" @focus=${()=>this._wrap(!0)}></span>
      </div>
    `}_holds(e){let t=e;for(;t;){if(t===this)return!0;t=t.assignedSlot??t.parentNode??(t instanceof ShadowRoot?t.host:null)}return!1}_onBackdropClick(e){e.target===e.currentTarget&&this._close()}_toggleInfo(){this._infoExpanded=!this._infoExpanded}_close(){this._infoExpanded=!1;let e=Ri();e&&this._holds(e)&&e.blur(),this.dispatchEvent(new CustomEvent(`rs-dialog-closed`,{bubbles:!0,composed:!0}))}};I([w({type:Boolean,reflect:!0})],Ui.prototype,`open`,void 0),I([w({type:String})],Ui.prototype,`heading`,void 0),I([w({type:String})],Ui.prototype,`icon`,void 0),I([w({type:Boolean})],Ui.prototype,`hasInfo`,void 0),I([w({type:Boolean,reflect:!0})],Ui.prototype,`sheet`,void 0),I([w({type:Boolean,reflect:!0})],Ui.prototype,`compact`,void 0),I([w({type:String})],Ui.prototype,`error`,void 0),I([T()],Ui.prototype,`_infoExpanded`,void 0),Ui=I([C(`rs-edit-dialog`)],Ui),S(),E(),L();var Wi=class extends x{constructor(...e){super(...e),this.open=!1,this.heading=``,this.icon=`mdi:alert-outline`,this.message=``,this.confirmLabel=``,this.destructive=!0,this.busy=!1,this.error=``}static{this.styles=[F,l`
      :host {
        display: contents;
      }

      p {
        margin: 0 0 var(--rs-space-3);
        font-size: var(--rs-font-md);
        line-height: 1.5;
      }

      ::slotted(p) {
        margin: 0 0 var(--rs-space-3) !important;
        font-size: var(--rs-font-md);
        line-height: 1.5;
        color: var(--secondary-text-color);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-4);
      }

      .grow {
        flex: 1;
      }

      /* Cancel and confirm wrap as one pair, never split across two lines. */
      .buttons {
        display: flex;
        gap: var(--rs-space-2);
        margin-left: auto;
      }
    `]}render(){if(!this.open)return b;let e=bt();return v`<rs-edit-dialog
      open
      compact
      sheet
      .icon=${this.icon}
      .heading=${this.heading}
      .error=${this.error}
      @rs-dialog-closed=${this._onClosed}
    >
      ${this.message?v`<p>${this.message}</p>`:b}
      <slot></slot>
      <div class="actions">
        <slot name="extra"></slot>
        <span class="grow"></span>
        <span class="buttons">
          <ha-button appearance="plain" ?disabled=${this.busy} @click=${this._cancel}
            >${D(`detail.cancel`,e)}</ha-button
          >
          <ha-button
            variant=${this.destructive?`danger`:`brand`}
            .loading=${this.busy}
            @click=${this._confirm}
            >${this.confirmLabel}</ha-button
          >
        </span>
      </div>
    </rs-edit-dialog>`}_onClosed(e){e.stopPropagation(),this._cancel()}_cancel(){this.busy||this.dispatchEvent(new CustomEvent(`cancel`))}_confirm(){this.busy||this.dispatchEvent(new CustomEvent(`confirm`))}};I([w({type:Boolean})],Wi.prototype,`open`,void 0),I([w({type:String})],Wi.prototype,`heading`,void 0),I([w({type:String})],Wi.prototype,`icon`,void 0),I([w({type:String})],Wi.prototype,`message`,void 0),I([w({type:String})],Wi.prototype,`confirmLabel`,void 0),I([w({type:Boolean})],Wi.prototype,`destructive`,void 0),I([w({type:Boolean})],Wi.prototype,`busy`,void 0),I([w({type:String})],Wi.prototype,`error`,void 0),Wi=I([C(`rs-confirm-dialog`)],Wi),S(),E(),L();var Gi=class extends x{constructor(...e){super(...e),this.kind=`number`,this.label=``,this.info=``,this.hint=``,this.suffix=``,this.value=null,this.disabled=!1,this.allowEmpty=!1}static{this.styles=[F,er,l`
      :host {
        display: block;
        min-width: 0;
      }

      ha-textfield {
        width: 100%;
      }
    `]}get _isTemp(){return this.kind!==`number`&&!!this.hass}_toShown(e){return this._isTemp?this.kind===`temperature`?M(e,this.hass):N(e,this.hass):e}_fromShown(e){return this._isTemp?this.kind===`temperature`?nn(e,this.hass):rn(e,this.hass):e}get _step(){return this.step===void 0?this._isTemp?en(this.hass)?1:.5:1:this.step}get _bounds(){let e=this._step,t=this.min===void 0?-1/0:this._toShown(this.min),n=this.max===void 0?1/0:this._toShown(this.max);return{min:Number.isFinite(t)?Math.ceil(t/e-1e-9)*e:t,max:Number.isFinite(n)?Math.floor(n/e+1e-9)*e:n}}_decimals(){let e=String(this._step);return e.includes(`.`)?e.split(`.`)[1].length:0}_format(e){return new Intl.NumberFormat(O,{maximumFractionDigits:this._isTemp?Math.max(1,this._decimals()):6,useGrouping:!1}).format(e)}_shownText(){return this.value===null||this.value===void 0||Number.isNaN(this.value)?``:this._format(this._toShown(this.value))}updated(e){e.has(`value`)&&this._field&&this._field.value!==this._shownText()&&(this._field.value=this._shownText())}render(){let{min:e}=this._bounds,t=this.suffix||(this._isTemp?j(this.hass):``);return v`<rs-field .info=${this.info} .hint=${this.hint}>
      <ha-textfield
        type="text"
        .inputMode=${e>=0?Number.isInteger(this._step)?`numeric`:`decimal`:`text`}
        .label=${this.label}
        .suffix=${t}
        .value=${this._shownText()}
        .disabled=${this.disabled}
        @change=${this._onChange}
      ></ha-textfield>
    </rs-field>`}_onChange(e){e.stopPropagation();let t=e.target;if(this.allowEmpty&&String(t.value).trim()===``){t.value=``,this.value!=null&&this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:null}}));return}let n=parseFloat(String(t.value).replace(/\s/g,``).replace(`−`,`-`).replace(`,`,`.`));if(!Number.isFinite(n)){t.value=this._shownText();return}let r=this._step,{min:i,max:a}=this._bounds,o=Number((Math.round(n/r)*r).toFixed(this._decimals())),s=Math.min(a,Math.max(i,o));t.value=this._format(s);let c=this._fromShown(s),l=this.value??NaN;Math.abs(c-l)<1e-6||this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:c}}))}};I([w({attribute:!1})],Gi.prototype,`hass`,void 0),I([w({type:String})],Gi.prototype,`kind`,void 0),I([w({type:String})],Gi.prototype,`label`,void 0),I([w({type:String})],Gi.prototype,`info`,void 0),I([w({type:String})],Gi.prototype,`hint`,void 0),I([w({type:String})],Gi.prototype,`suffix`,void 0),I([w({type:Number})],Gi.prototype,`value`,void 0),I([w({type:Number})],Gi.prototype,`min`,void 0),I([w({type:Number})],Gi.prototype,`max`,void 0),I([w({type:Number})],Gi.prototype,`step`,void 0),I([w({type:Boolean})],Gi.prototype,`disabled`,void 0),I([w({type:Boolean,attribute:`allow-empty`})],Gi.prototype,`allowEmpty`,void 0),I([lt(`ha-textfield`)],Gi.prototype,`_field`,void 0),Gi=I([C(`rs-number-field`)],Gi),S(),E(),L();var Ki=2,qi=`__inherit__`,Ji=e=>e===qi?``:e??``,Yi=[`seer`,`seer2`,`btu_heating`,`btu_cooling`,`low_temp_btu`,`low_temp_point_c`,`min_operating_temp_c`,`inverter_type`,`fuel_type`,`electric_type`,`afue_pct`,`burner_stages`,`heat_fuel`,`heat_fuel_aux`,`cool_fuel`,`cool_eta_pct`,`heat_active`,`heat_aux_active`,`cool_active`],Xi=600,Zi=`\0list`,H=class extends x{constructor(...e){super(...e),this.devices=[],this.compressorGroups=[],this.selectedTempSensor=``,this.valveProtectionExclude=new Set,this.valveProtectionEnabled=!1,this.coilDryEnabledGlobal=!1,this.coilDryMinutesGlobal=20,this.coilDryModeGlobal=`fan_only`,this.coilDryFanModeGlobal=`low`,this.editing=!1,this.focusEntity=``,this._showBoostHint=!1,this._selectedThermostats=new Set,this._selectedCoolingDevices=new Set,this._heatingSystemType=``,this._selectedForEdit=``,this._detailOpen=!1,this._narrow=!1,this._confirmRemove=``,this._returnFocus=``,this._focusAdded=``,this._onBack=()=>{this._returnFocus=this._selectedForEdit,this._confirmRemove=``,this._detailOpen=!1},this._entityFilter=e=>{let t=e.entity_id;return t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`)||this.devices.some(e=>e.entity_id===t)?!1:t.startsWith(`climate.`)}}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0,n=t>0&&t<Xi;n!==this._narrow&&(this._narrow=n)}),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}willUpdate(e){if(e.has(`devices`)){this._selectedThermostats=new Set(this.devices.filter(e=>e.type===`trv`).map(e=>e.entity_id)),this._selectedCoolingDevices=new Set(this.devices.filter(e=>e.type===`ac`).map(e=>e.entity_id)),this._heatingSystemType=Ni(this.devices);let e=new Set(this.devices.map(e=>e.entity_id));this._selectedForEdit&&!e.has(this._selectedForEdit)&&(this._selectedForEdit=``,this._detailOpen=!1),!this._selectedForEdit&&this.devices.length>0&&(this._selectedForEdit=this._orderedDevices()[0].entity_id)}e.has(`focusEntity`)&&this.devices.some(e=>e.entity_id===this.focusEntity)&&(this._selectedForEdit=this.focusEntity,this._detailOpen=!0)}updated(e){if(!this.editing)return;let t=this.renderRoot;if(this._returnFocus===Zi)e.has(`devices`)&&(this._returnFocus=``,this._focusWhenReady(`.list rs-list-row, .list ha-entity-picker`));else if(this._focusAdded&&e.has(`devices`)){let e=this._focusAdded;this._focusAdded=``,this._focusWhenReady(this._narrow?`.back`:`rs-list-row[data-eid="${CSS.escape(e)}"]`)}else if(this._narrow&&e.get(`_detailOpen`)!==void 0){if(this._detailOpen)t.querySelector(`.back`)?.focus();else if(this._returnFocus){let e=`rs-list-row[data-eid="${CSS.escape(this._returnFocus)}"]`;this._returnFocus=``,this._focusWhenReady(e)}}}async _focusWhenReady(e){let t=this.renderRoot.querySelector(e);await t?.updateComplete,t?.focus()}static{this.styles=[F,er,Li,l`
      :host {
        display: block;
      }

      .md {
        display: grid;
        grid-template-columns: minmax(0, 260px) minmax(0, 1fr);
        gap: var(--rs-space-5);
        align-items: start;
      }

      .md.single {
        grid-template-columns: minmax(0, 1fr);
      }

      .list {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-1);
        min-width: 0;
        --rs-list-row-padding: var(--rs-space-3);
      }

      /* rows reach past the column so their text lines up with the titles */
      .list rs-list-row {
        margin-inline: calc(-1 * var(--rs-space-3));
      }

      .list .group-title {
        margin: var(--rs-space-3) 0 var(--rs-space-1);
      }

      .list .group-title:first-child {
        margin-top: 0;
      }

      .list ha-entity-picker {
        margin-top: var(--rs-space-3);
      }

      .detail {
        --rs-form-inline: var(--rs-space-4);
        min-width: 0;
      }

      .detail.box {
        padding: var(--rs-space-2) var(--rs-space-4) var(--rs-space-4);
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
      }

      .detail.flat {
        --rs-form-inline: var(--rs-space-6);
      }

      .detail-head {
        margin: 0 calc(-1 * var(--rs-form-inline)) var(--rs-space-3);
        --rs-list-row-padding: var(--rs-form-inline);
      }

      .back {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-height: var(--rs-touch);
        margin: calc(-1 * var(--rs-space-2)) 0 var(--rs-space-2) calc(-1 * var(--rs-space-2));
        padding: 0 var(--rs-space-3) 0 var(--rs-space-2);
        border: none;
        border-radius: var(--rs-radius-sm);
        background: none;
        color: var(--primary-color);
        font: inherit;
        font-size: var(--rs-font-md);
        font-weight: 500;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }

      .back:hover {
        background: var(--rs-fill-primary);
      }

      .back:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .room-section {
        margin-top: var(--rs-space-6);
        padding-top: var(--rs-space-5);
        border-top: 1px solid var(--rs-border);
      }

      /* Nameplate specs: the head unit's own capacity vs the shared exterior unit. */
      .specs-subhead {
        margin: var(--rs-space-4) 0 var(--rs-space-1);
        font-size: var(--rs-font-sm);
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }

      .specs-separator {
        border: none;
        border-top: 1px solid var(--rs-border);
        margin: var(--rs-space-4) 0 0;
      }
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=[...this.devices.filter(e=>e.type===`trv`),...this.devices.filter(e=>e.type!==`trv`)];return v`
      ${t.map(e=>this._renderViewRow(e))}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`detail.devices.add`,e)}
        .secondary=${t.length?``:D(`detail.devices.none_hint`,e)}
        ?wrap=${!t.length}
        @row-click=${e=>this._fireEdit(e)}
      ></rs-list-row>
    `}_deviceSummary(e){let t=this.hass.language,n=[D(e.type===`trv`?`card.thermostat`:`card.ac`,t)];e.type===`trv`&&this._heatingSystemType&&n.push(this._heatingSystemType===`radiator`?D(`devices.system_type_radiator`,t):this._heatingSystemType===`underfloor`?D(`devices.system_type_underfloor`,t):this._heatingSystemType),e.idle_action===`fan_only`?n.push(D(`devices.idle_action_fan_only`,t)+(e.idle_fan_mode?` (${e.idle_fan_mode})`:``)):e.idle_action===`low`?n.push(D(`devices.idle_action_low`,t)):e.idle_action===`setback`&&n.push(D(`devices.idle_action_setback`,t));let r=e.type===`trv`&&!!e.valve_opening_entity&&!!e.valve_closing_entity;return e.setpoint_mode===`direct`&&this.selectedTempSensor&&!r&&n.push(D(`devices.setpoint_mode_direct`,t)),r&&this.selectedTempSensor&&n.push(D(`devices.valve_direct_badge`,t)),this.valveProtectionEnabled&&this.valveProtectionExclude.has(e.entity_id)&&n.push(D(`devices.valve_protection_excluded`,t)),n.join(` · `)}_renderViewRow(e){let t=this.hass.language,n=e.entity_id,r=this.hass.states[n],i=r?.attributes?.friendly_name||n,a=r?.attributes??{},o=a.hvac_action,s=!r||r.state===`unavailable`,c=``,l=``;s?c=D(`detail.devices.unavailable`,t):o===`heating`||o===`preheating`?(c=D(`card.state.heating`,t),l=`var(--rs-heat)`):o===`cooling`?(c=D(`card.state.cooling`,t),l=`var(--rs-cool)`):r.state===`off`&&(c=D(`card.state.off`,t));let u=a.current_temperature,d=typeof u==`number`?`${k(u,1)}\u00a0${j(this.hass)}`:``,f=[c,d].filter(Boolean).join(` · `);return v`<rs-list-row
      clickable
      chevron
      .icon=${e.type===`trv`?`mdi:thermostat`:`mdi:air-conditioner`}
      .iconColor=${l}
      icon-label=${D(`detail.more_info`,t)}
      .heading=${i}
      .secondary=${this._deviceSummary(e)}
      .value=${f}
      @row-click=${e=>this._fireEdit(e,n)}
      @icon-click=${()=>qn(this,n)}
    ></rs-list-row>`}_fireEdit(e,t){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{detail:{entityId:t},bubbles:!0,composed:!0}))}_orderedDevices(){return[...this.devices.filter(e=>e.type===`trv`),...this.devices.filter(e=>e.type!==`trv`)]}_name(e){return this.hass.states[e]?.attributes?.friendly_name||e}_liveStatus(e,t){let n=this.hass.language,r=this.hass.states[e];if(!r||r.state===`unavailable`)return{text:D(`detail.devices.unavailable`,n),color:``,temp:``};let i=r.attributes?.hvac_action,a=``,o=``;i===`heating`||i===`preheating`?(a=D(`card.state.heating`,n),o=`var(--rs-heat)`):i===`cooling`?(a=D(`card.state.cooling`,n),o=`var(--rs-cool)`):r.state===`off`?a=D(`card.state.off`,n):t&&(a=D(`detail.devices.mode`,n,{mode:this.hass.formatEntityState?.(r)??r.state}));let s=r.attributes?.current_temperature,c=typeof s==`number`?`${k(s,1)}\u00a0${j(this.hass)}`:``;return{text:a,color:o,temp:c}}_areaClimateIds(){return It(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>e.startsWith(`climate.`)&&!e.startsWith(`climate.thermalaccountant_`))}_renderEditMode(){let e=this.devices.find(e=>e.entity_id===this._selectedForEdit);return this._narrow?this._detailOpen&&e?v`<button type="button" class="back" @click=${this._onBack}>
            <ha-icon icon="mdi:arrow-left" aria-hidden="true"></ha-icon>
            ${D(`detail.devices.back`,this.hass.language)}
          </button>
          <div class="detail flat">${this._renderDeviceDetail(e)}</div>`:v`${this._renderList()} ${this._renderRoomSection()}`:v`
      <div class="md ${e?``:`single`}">
        ${this._renderList()}
        ${e?v`<div class="detail box">${this._renderDeviceDetail(e)}</div>`:b}
      </div>
      ${this._renderRoomSection()}
    `}_renderList(){let e=this.hass.language,t=new Set(this.devices.map(e=>e.entity_id)),n=this._areaClimateIds().filter(e=>!t.has(e));return v`<div class="list">
      ${this.devices.length?v`<h4 class="group-title">${D(`detail.devices.in_room`,e)}</h4>
              ${this._orderedDevices().map(e=>this._renderListRow(e))}`:b}
      ${n.length?v`<h4 class="group-title">${D(`detail.devices.in_area`,e)}</h4>
              ${n.map(e=>this._renderSuggestion(e))}`:b}
      ${!this.devices.length&&!n.length?v`<p class="note">${D(`devices.no_climate`,e)}</p>`:b}
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${[`climate`]}
        .entityFilter=${this._entityFilter}
        .value=${``}
        .label=${D(`detail.devices.add`,e)}
        @value-changed=${this._onEntityPicked}
      ></ha-entity-picker>
    </div>`}_renderListRow(e){let t=this.hass.language,n=e.entity_id,r=this._liveStatus(n,!1),i=!this._areaClimateIds().includes(n),a=[D(e.type===`trv`?`devices.type_thermostat`:`devices.type_ac`,t),r.text,i?D(`devices.other_area`,t):``].filter(Boolean);return v`<rs-list-row
      clickable
      data-eid=${n}
      .chevron=${this._narrow}
      .selected=${!this._narrow&&n===this._selectedForEdit}
      .icon=${e.type===`trv`?`mdi:thermostat`:`mdi:air-conditioner`}
      .iconColor=${r.color}
      .heading=${this._name(n)}
      .secondary=${a.join(` · `)}
      .value=${r.temp}
      @row-click=${()=>this._openDetail(n)}
    ></rs-list-row>`}_renderSuggestion(e){let t=this.hass.language;return v`<rs-list-row
      clickable
      plain-icon
      icon="mdi:plus"
      .heading=${this._name(e)}
      .secondary=${D(`detail.devices.add_suggestion`,t)}
      .value=${this._liveStatus(e,!1).temp}
      @row-click=${()=>this._addDevice(e)}
    ></rs-list-row>`}_renderRoomSection(){if(this._selectedThermostats.size===0)return b;let e=this.hass.language;return v`<section class="room-section group">
      <h4 class="group-title">
        ${D(`devices.heating_system_type`,e)}
        <rs-info-icon .text=${D(`devices.heating_system_type_info`,e)}></rs-info-icon>
      </h4>
      <p class="note">${D(`devices.heating_system_type_scope`,e)}</p>
      <rs-segmented
        wrap
        .label=${D(`devices.heating_system_type`,e)}
        .options=${[{value:``,label:D(`devices.system_type_none`,e)},{value:`radiator`,label:D(`devices.system_type_radiator`,e)},{value:`underfloor`,label:D(`devices.system_type_underfloor`,e)}]}
        .value=${this._heatingSystemType}
        @value-changed=${e=>{e.stopPropagation(),this._onHeatingSystemTypeChange(e.detail.value)}}
      ></rs-segmented>
      ${this._showBoostHint?v`<p class="note">${D(`devices.heating_system_type_boost_hint`,e)}</p>`:b}
    </section>`}_choice(e,t,n,r,i){let a=i&&!t.some(e=>e.value===n)?[...t,i]:t;return v`<rs-segmented
      wrap
      .label=${e}
      .options=${a}
      .value=${n}
      @value-changed=${e=>{e.stopPropagation(),r(e.detail.value)}}
    ></rs-segmented>`}_renderDeviceDetail(e){let t=this.hass.language,n=e.entity_id,r=e.type===`trv`,i=this._liveStatus(n,!0),a=!this._areaClimateIds().includes(n),o=!!this.selectedTempSensor,s=r&&!!e.valve_opening_entity&&!!e.valve_closing_entity,c=this._showValveFields(e);return v`
      <rs-list-row
        class="detail-head"
        wrap
        single-line
        .icon=${r?`mdi:thermostat`:`mdi:air-conditioner`}
        .iconColor=${i.color}
        icon-label=${D(`detail.more_info`,t)}
        .heading=${this._name(n)}
        .secondary=${[n,a?D(`devices.other_area`,t):``].filter(Boolean).join(` · `)}
        .value=${[i.text,i.temp].filter(Boolean).join(` · `)}
        @icon-click=${()=>qn(this,n)}
      ></rs-list-row>

      <div class="group">
        <h4 class="group-title">
          ${D(`devices.type_label`,t)}
          <rs-info-icon .text=${D(`devices.type_info`,t)}></rs-info-icon>
        </h4>
        ${this._choice(D(`devices.type_label`,t),[{value:`trv`,label:D(`devices.type_thermostat`,t),icon:`mdi:thermostat`},{value:`ac`,label:D(`devices.type_ac`,t),icon:`mdi:air-conditioner`}],e.type,e=>this._onDeviceTypeChange(n,e))}
        ${o?b:v`<p class="note">${D(`devices.managed_note`,t)}</p>`}
      </div>

      ${o&&!s?this._renderControlGroup(e):b}
      ${this._renderIdleGroup(e)}
      ${r&&(c||this.valveProtectionEnabled)?this._renderValveGroup(e):b}
      ${e.type===`ac`?this._renderCoilDryGroup(e):b}
      ${e.type===`ac`?this._renderSpecsGroup(e):b}
      <div class="group">${this._renderRemove(e)}</div>
    `}_renderControlGroup(e){let t=this.hass.language,n=e.entity_id;return v`<div class="group">
      <h4 class="group-title">
        ${D(`devices.setpoint_mode`,t)}
        <rs-info-icon .text=${D(`devices.setpoint_mode_info`,t)}></rs-info-icon>
      </h4>
      ${this._choice(D(`devices.setpoint_mode`,t),[{value:`proportional`,label:D(`devices.setpoint_mode_proportional`,t)},{value:`direct`,label:D(`devices.setpoint_mode_direct`,t)}],e.setpoint_mode??`proportional`,e=>this._onSetpointModeChange(n,e))}
      ${e.setpoint_mode===`direct`?v`<rs-number-field
              .hass=${this.hass}
              kind="temperature-delta"
              .label=${D(`devices.setpoint_offset`,t)}
              .info=${D(`devices.setpoint_offset_info`,t)}
              .value=${e.setpoint_offset??0}
              .min=${-5}
              .max=${5}
              @value-changed=${e=>this._onSetpointOffsetChange(n,e.detail.value)}
            ></rs-number-field>`:b}
    </div>`}_renderIdleGroup(e){let t=this.hass.language,n=e.entity_id,r=e.type===`trv`,i=this.hass.states[n],a=i?.attributes?.hvac_modes??[],o=i?.attributes?.fan_modes??[],s=e.idle_action??`off`,c=e=>({value:e,label:D(`devices.idle_action_${e}`,t)}),l=r?[c(`off`),c(`low`)]:[c(`off`),...a.includes(`fan_only`)?[c(`fan_only`)]:[],c(`setback`)];return v`<div class="group">
      <h4 class="group-title">
        ${D(`devices.idle_action`,t)}
        <rs-info-icon
          .text=${r?D(`devices.idle_info_trv`,t):D(`devices.idle_info_ac`,t,{delta:`${k(N(Ki,this.hass))}\u00a0${j(this.hass)}`})}
        ></rs-info-icon>
      </h4>
      ${this._choice(D(`devices.idle_action`,t),l,s,e=>this._onIdleActionChange(n,e),c(s))}
      ${!r&&s===`fan_only`?v`<rs-field .info=${D(`devices.idle_fan_mode_info`,t)}>
              <ha-select
                .label=${D(`devices.idle_fan_mode`,t)}
                .value=${e.idle_fan_mode===``?`__keep__`:e.idle_fan_mode??`low`}
                .options=${[{value:`__keep__`,label:D(`devices.idle_fan_mode_keep`,t)},...o.map(e=>({value:e,label:this._fanModeLabel(n,e)}))]}
                @selected=${e=>{let t=R(e);this._onIdleFanModeChange(n,t===`__keep__`?``:t)}}
                @closed=${e=>e.stopPropagation()}
                fixedMenuPosition
              >
                <ha-list-item value="__keep__"
                  >${D(`devices.idle_fan_mode_keep`,t)}</ha-list-item
                >
                ${o.map(e=>v`<ha-list-item value=${e}>${this._fanModeLabel(n,e)}</ha-list-item>`)}
              </ha-select>
            </rs-field>`:b}
      ${!r&&s===`setback`&&this.selectedTempSensor?v`<rs-list-row
              switch
              wrap
              .heading=${D(`devices.setback_auto_off`,t)}
              .checked=${e.setback_auto_off??!1}
              @toggle-changed=${e=>this._onSetbackAutoOffChange(n,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${D(`devices.setback_auto_off_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:b}
    </div>`}_showValveFields(e){return e.type!==`trv`||!this.selectedTempSensor?!1:!!e.valve_opening_entity&&!!e.valve_closing_entity||this._deviceNumberEntities(e.entity_id).length>0}_renderValveGroup(e){let t=this.hass.language,n=e.entity_id,r=this._deviceNumberEntities(n),i=!!e.valve_opening_entity&&!!e.valve_closing_entity,a=this._detectValvePair(r),o=e.valve_closing_mode===`idle_opening`,s=!!a&&!o&&(!e.valve_opening_entity||e.valve_opening_entity===a[0]&&e.valve_closing_entity===a[1]),c=this._showValveFields(e),l=(e,t,n)=>v`<ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${[`number`]}
        .includeEntities=${r.length?r:void 0}
        .value=${e}
        .label=${t}
        @value-changed=${e=>n(e.detail.value)}
      ></ha-entity-picker>`;return v`<div class="group">
      <h4 class="group-title">${D(`devices.group_valve`,t)}</h4>
      ${c&&s?v`<rs-list-row
              switch
              wrap
              .heading=${D(`devices.valve_direct_control`,t)}
              .checked=${i}
              @toggle-changed=${e=>this._onValveToggle(n,e.detail?a:null)}
            >
              <rs-info-icon
                slot="end"
                .text=${D(`devices.valve_direct_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:b}
      ${c&&!s?v`<rs-field .info=${D(`devices.valve_opening_info`,t)}>
                ${l(e.valve_opening_entity??``,D(`devices.valve_opening_entity`,t),e=>this._onValveOpeningChange(n,e,r))}
              </rs-field>
              <rs-field
                .info=${D(o?`devices.valve_idle_opening_info`:`devices.valve_closing_info`,t)}
              >
                ${l(e.valve_closing_entity??``,D(o?`devices.valve_idle_opening_entity`:`devices.valve_closing_entity`,t),e=>this._onValveClosingChange(n,e))}
              </rs-field>
              <rs-field
                .label=${D(`devices.valve_closing_mode`,t)}
                .info=${D(`devices.valve_closing_mode_info`,t)}
              >
                ${this._choice(D(`devices.valve_closing_mode`,t),[{value:`closing_degree`,label:D(`devices.valve_closing_mode_closing_degree`,t)},{value:`idle_opening`,label:D(`devices.valve_closing_mode_idle_opening`,t)}],o?`idle_opening`:`closing_degree`,e=>this._onValveClosingModeChange(n,e))}
              </rs-field>`:b}
      ${this.valveProtectionEnabled?v`<rs-list-row
              switch
              wrap
              .heading=${D(`devices.valve_protection_exclude`,t)}
              .checked=${this.valveProtectionExclude.has(n)}
              @toggle-changed=${e=>this._onValveProtectionExcludeToggle(n,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${D(`devices.valve_protection_exclude_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:b}
    </div>`}_renderCoilDryGroup(e){let t=this.hass.language,n=e.entity_id,r=e.coil_dry??`inherit`,i=this.hass.states[n]?.attributes?.fan_modes??[],a=e=>D(e===`dry`?`devices.coil_dry_mode_dry`:`devices.coil_dry_mode_fan_only`,t),o=D(`devices.coil_dry_mode_inherit`,t,{value:a(this.coilDryModeGlobal)}),s=D(`devices.coil_dry_fan_mode_inherit`,t,{value:this._globalFanModeLabel(t,n)}),c=(e.coil_dry_minutes??0)>0,l=r===`on`||r===`inherit`&&this.coilDryEnabledGlobal;return v`<div class="group">
      <h4 class="group-title">
        ${D(`devices.group_coil_dry`,t)}
        <rs-info-icon .text=${D(`devices.coil_dry_info`,t)}></rs-info-icon>
      </h4>
      ${this._choice(D(`devices.group_coil_dry`,t),[{value:`inherit`,label:D(this.coilDryEnabledGlobal?`devices.coil_dry_inherit_on`:`devices.coil_dry_inherit_off`,t)},{value:`on`,label:D(`devices.coil_dry_on`,t)},{value:`off`,label:D(`devices.coil_dry_off`,t)}],r,e=>this._onCoilDryChange(n,e))}
      ${r===`inherit`&&!this.coilDryEnabledGlobal?v`<p class="note">${D(`devices.coil_dry_global_off_hint`,t)}</p>`:b}
      ${l?v`<rs-field
                .label=${D(`devices.coil_dry_minutes`,t)}
                .info=${D(`devices.coil_dry_minutes_info`,t)}
              >
                ${this._choice(D(`devices.coil_dry_minutes`,t),[{value:qi,label:D(`devices.coil_dry_mode_inherit`,t,{value:jt(this.coilDryMinutesGlobal,t)})},{value:`own`,label:D(`devices.coil_dry_minutes_own`,t)}],c?`own`:qi,e=>this._onCoilDryMinutesChange(n,e===`own`?this.coilDryMinutesGlobal:0))}
              </rs-field>
              ${c?v`<rs-number-field
                      .label=${D(`devices.coil_dry_minutes_own`,t)}
                      suffix="min"
                      .min=${1}
                      .max=${60}
                      .value=${e.coil_dry_minutes??this.coilDryMinutesGlobal}
                      @value-changed=${e=>this._onCoilDryMinutesChange(n,e.detail.value)}
                    ></rs-number-field>`:b}
              <rs-field
                .label=${D(`devices.coil_dry_mode`,t)}
                .info=${D(`devices.coil_dry_mode_info`,t)}
              >
                ${this._choice(D(`devices.coil_dry_mode`,t),[{value:qi,label:o},{value:`fan_only`,label:a(`fan_only`)},{value:`dry`,label:a(`dry`)}],e.coil_dry_mode||qi,e=>this._onCoilDryModeChange(n,Ji(e)))}
              </rs-field>
              ${e.coil_dry_mode===`dry`?v`<p class="note warn">
                      <ha-icon icon="mdi:alert-outline" aria-hidden="true"></ha-icon>
                      <span>${D(`coil_dry.mode_dry_warning`,t)}</span>
                    </p>`:b}
              <rs-field .info=${D(`devices.coil_dry_fan_mode_info`,t)}>
                <ha-select
                  .label=${D(`devices.coil_dry_fan_mode`,t)}
                  .value=${e.coil_dry_fan_mode||qi}
                  .options=${[{value:qi,label:s},{value:`__keep__`,label:D(`devices.coil_dry_fan_mode_keep`,t)},...i.map(e=>({value:e,label:this._fanModeLabel(n,e)}))]}
                  @selected=${e=>this._onCoilDryFanModeChange(n,Ji(R(e)))}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                >
                  <ha-list-item value=${qi}>${s}</ha-list-item>
                  <ha-list-item value="__keep__"
                    >${D(`devices.coil_dry_fan_mode_keep`,t)}</ha-list-item
                  >
                  ${i.map(e=>v`<ha-list-item value=${e}>${this._fanModeLabel(n,e)}</ha-list-item>`)}
                </ha-select>
              </rs-field>`:b}
    </div>`}_renderSpecsGroup(e){let t=this.hass.language,n=e.entity_id,r=e=>e===`gas`||e===`oil`||e===`propane`,i=this._compressorGroupFor(n),a=this._effectiveSpecs(e,i),o=a.fuel_type??``,s=a.electric_type??``,c=a.heat_fuel||(o===`dual_fuel`?`gas`:r(o)?o:s===`resistance`?`resistance`:o===`electric`||s===`heat_pump`?`heat_pump`:``),l=a.heat_fuel_aux||``,u=a.cool_fuel||(s===`resistance`?``:o===`dual_fuel`||o===`electric`||s===`heat_pump`?`heat_pump`:``),d=[{value:``,labelKey:`devices.fuel_unknown`},{value:`heat_pump`,labelKey:`devices.fuel_heat_pump`},{value:`resistance`,labelKey:`devices.fuel_resistance`},{value:`gas`,labelKey:`devices.fuel_gas`},{value:`oil`,labelKey:`devices.fuel_oil`},{value:`propane`,labelKey:`devices.fuel_propane`}],f=[{value:``,labelKey:`devices.fuel_unknown`},{value:`heat_pump`,labelKey:`devices.fuel_heat_pump_ac`}],p=(e,r,i,a,o,s,c)=>v`
      <rs-field .label=${D(a,t)}>
        ${this._choice(D(a,t),s.map(e=>({value:e.value,label:D(e.labelKey,t)})),o,t=>this._onFuelSlotChange(n,e,t))}
      </rs-field>
      ${o?v`<rs-list-row
              switch
              wrap
              .heading=${D(i,t)}
              .checked=${c}
              @toggle-changed=${e=>this._onSpecActiveChange(n,r,e.detail)}
            ></rs-list-row>`:b}
    `,m=(e,r,i,o,s,c)=>v`<rs-number-field
        allow-empty
        .hass=${this.hass}
        .label=${D(r,t)}
        suffix=${i}
        .step=${o}
        .min=${s}
        .max=${c}
        .value=${a[e]??null}
        @value-changed=${t=>this._onDeviceSpecChange(n,e,t.detail.value)}
      ></rs-number-field>`,h=(e,r)=>v`<rs-number-field
        allow-empty
        .hass=${this.hass}
        kind="temperature"
        .label=${D(r,t)}
        .min=${-40}
        .max=${40}
        .value=${a[e]??null}
        @value-changed=${t=>this._onDeviceSpecChange(n,e,t.detail.value)}
      ></rs-number-field>`,ee=(e,r,i,a)=>v`<rs-field .label=${D(r,t)}>
        ${this._choice(D(r,t),i.map(e=>({value:e.value,label:D(e.labelKey,t)})),a,t=>this._onEnumSpecChange(n,e,t))}
      </rs-field>`,g=c===`heat_pump`||l===`heat_pump`,te=u===`heat_pump`,ne=g||te,re=c===`heat_pump`,ie=l===`heat_pump`,ae=r(c),oe=!ae&&r(l),se=re,ce=!re&&ie,le=!re&&!ie&&te,_=g||!!l,ue=re&&_,de=!re&&_&&!!l,fe=()=>v`
      ${m(`afue_pct`,`devices.afue_pct`,`%`,.5,40,100)}
      ${ee(`burner_stages`,`devices.burner_stages`,[{value:``,labelKey:`devices.burner_unknown`},{value:`single_stage`,labelKey:`devices.burner_single`},{value:`two_stage`,labelKey:`devices.burner_two`},{value:`modulating`,labelKey:`devices.burner_modulating`}],a.burner_stages??``)}
    `,pe=()=>v`
      ${m(`seer2`,`devices.seer2`,``,.1,1,40)}${m(`seer`,`devices.seer`,``,.1,1,40)}
    `,me=()=>ee(`inverter_type`,`devices.inverter_type`,[{value:``,labelKey:`devices.inverter_type_unknown`},{value:`inverter`,labelKey:`devices.inverter_type_inverter`},{value:`fixed_speed`,labelKey:`devices.inverter_type_fixed_speed`},{value:`dual_stage`,labelKey:`devices.inverter_type_dual_stage`}],a.inverter_type??``),he=()=>v`
      ${m(`btu_heating`,`devices.btu_heating`,`BTU/h`,500,1e3,2e5)}
      ${m(`low_temp_btu`,`devices.low_temp_btu`,`BTU/h`,500,1e3,2e5)}
      ${h(`low_temp_point_c`,`devices.low_temp_point`)}
    `;return v`<div class="group">
      <h4 class="group-title">${D(`devices.group_specs`,t)}</h4>
      <p class="note">${D(`devices.specs_hint`,t)}</p>
      ${ne?v`
              <h5 class="specs-subhead">${D(`devices.specs_head_unit`,t)}</h5>
              ${m(`btu_head`,`devices.btu_head`,`BTU/h`,500,1e3,2e5)}
              <hr class="specs-separator" />
              <h5 class="specs-subhead">${D(`devices.specs_exterior_unit`,t)}</h5>
            `:b}
      ${i?v`<p class="note">
              ${D(`devices.shared_compressor_note`,t,{group:i.name||i.id})}
            </p>`:b}
      ${p(`heat_fuel`,`heat_active`,`devices.heat_active`,`devices.heat_fuel`,c,d,a.heat_active!==!1)}
      ${ae?fe():b} ${se?pe():b}
      ${re?he():b}
      ${ue?h(`min_operating_temp_c`,`devices.min_operating_temp`):b}
      ${se?me():b}
      ${p(`heat_fuel_aux`,`heat_aux_active`,`devices.heat_aux_active`,`devices.heat_fuel_aux`,l,d,a.heat_aux_active!==!1)}
      ${oe?fe():b} ${ce?pe():b}
      ${ce?he():b}
      ${de?h(`min_operating_temp_c`,`devices.min_operating_temp`):b}
      ${ce?me():b}
      ${p(`cool_fuel`,`cool_active`,`devices.cool_active`,`devices.cool_fuel`,u,f,a.cool_active!==!1)}
      ${te?m(`btu_cooling`,`devices.btu_cooling`,`BTU/h`,500,1e3,2e5):b}
      ${le?pe():b} ${le?me():b}
      ${r(u)?m(`cool_eta_pct`,`devices.cool_eta_pct`,`%`,1,1,200):b}
    </div>`}_compressorGroupFor(e){return this.compressorGroups.find(t=>t.members.includes(e))}_effectiveSpecs(e,t){if(!t)return e;let n={},r=t;for(let e of Yi){let t=r[e];t!=null&&t!==``&&(n[e]=t)}return{...e,...n}}_updateGroupSpec(e,t){let n={...e};t(n),this.dispatchEvent(new CustomEvent(`compressor-group-changed`,{detail:{compressorGroups:this.compressorGroups.map(t=>t.id===e.id?n:t)},bubbles:!0,composed:!0}))}_onFuelSlotChange(e,t,n){let r=t===`heat_fuel`?`heat_active`:t===`heat_fuel_aux`?`heat_aux_active`:`cool_active`,i=this._compressorGroupFor(e);i?this._updateGroupSpec(i,e=>{n===``?(delete e[t],delete e[r],delete e.fuel_type,delete e.electric_type):(e[t]=n,delete e.fuel_type,delete e.electric_type)}):this._fireDeviceChanged(this.devices.map(i=>{if(i.entity_id!==e)return i;let a={...i};return n===``?(delete a[t],delete a[r],delete a.fuel_type,delete a.electric_type):(a[t]=n,delete a.fuel_type,delete a.electric_type),a}))}_onSpecActiveChange(e,t,n){let r=this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return i[t]=n,i}))}_onEnumSpecChange(e,t,n){let r=this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{n===``?delete e[t]:e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return n===``?delete i[t]:i[t]=n,i}))}_onDeviceSpecChange(e,t,n){let r=t===`btu_head`?void 0:this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{n==null||Number.isNaN(n)?delete e[t]:e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return n==null||Number.isNaN(n)?delete i[t]:i[t]=n,i}))}_fanModeLabel(e,t){return Ii(this.hass,t,this.hass.states[e])}_renderRemove(e){let t=this.hass.language,n=e.entity_id;return v`<rs-list-row
        class="remove"
        clickable
        variant="danger"
        icon="mdi:minus-circle-outline"
        .heading=${D(`detail.devices.remove`,t)}
        @row-click=${()=>{this._confirmRemove=n}}
      ></rs-list-row>
      <rs-confirm-dialog
        .open=${this._confirmRemove===n}
        icon="mdi:minus-circle-outline"
        .heading=${D(`detail.devices.remove`,t)}
        .message=${D(`detail.devices.remove_confirm`,t,{name:this._name(n)})}
        .confirmLabel=${D(`detail.devices.remove_action`,t)}
        @cancel=${()=>{this._confirmRemove=``}}
        @confirm=${()=>this._removeDevice(n)}
      ></rs-confirm-dialog>`}_openDetail(e){this._selectedForEdit=e,this._confirmRemove=``,this._detailOpen=!0}_detectClimateType(e){return(this.hass.states[e]?.attributes?.hvac_modes??[]).some(e=>[`cool`,`heat_cool`].includes(e))?`ac`:`thermostat`}_addDevice(e){if(this.devices.some(t=>t.entity_id===e))return;let t=this._detectClimateType(e)===`thermostat`?`trv`:`ac`;this._focusAdded=e,this._fireDeviceChanged([...this.devices,{entity_id:e,type:t,role:`auto`}]),this._selectedForEdit=e,this._confirmRemove=``,this._detailOpen=!0}_removeDevice(e){this._confirmRemove=``,this._returnFocus=Zi,this._fireDeviceChanged(this.devices.filter(t=>t.entity_id!==e))}_onDeviceTypeChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n,type:t};return t===`ac`&&r.idle_action===`low`&&(r.idle_action=`off`),t===`trv`&&r.coil_dry===`on`&&(r.coil_dry=`inherit`),t===`ac`&&(delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode),r});this._fireDeviceChanged(n)}_onValveProtectionExcludeToggle(e,t){this.dispatchEvent(new CustomEvent(`valve-protection-exclude-toggle`,{detail:{entityId:e,excluded:t},bubbles:!0,composed:!0}))}_onIdleActionChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n,idle_action:t};return t===`fan_only`&&!n.idle_fan_mode&&(r.idle_fan_mode=`low`),r});this._fireDeviceChanged(n)}_onSetbackAutoOffChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?r.setback_auto_off=!0:delete r.setback_auto_off,r});this._fireDeviceChanged(n)}_onIdleFanModeChange(e,t){let n=this.devices.map(n=>n.entity_id===e?{...n,idle_fan_mode:t}:n);this._fireDeviceChanged(n)}_onSetpointModeChange(e,t){let n=this.devices.map(n=>n.entity_id===e?{...n,setpoint_mode:t}:n);this._fireDeviceChanged(n)}_onSetpointOffsetChange(e,t){let n=Math.max(-5,Math.min(5,Math.round(t*100)/100));this._fireDeviceChanged(this.devices.map(t=>t.entity_id===e?{...t,setpoint_offset:n}:t))}_globalFanModeLabel(e,t){return this.coilDryFanModeGlobal===``?D(`devices.coil_dry_fan_mode_keep`,e):this._fanModeLabel(t,this.coilDryFanModeGlobal)}_onCoilDryChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry:t}:n))}_onCoilDryMinutesChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_minutes:t}:n))}_onCoilDryModeChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_mode:t}:n))}_onCoilDryFanModeChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_fan_mode:t}:n))}_deviceNumberEntities(e){let t=this.hass.entities?.[e]?.device_id;if(!t)return[];let n=Object.values(this.hass.entities).filter(e=>e.device_id===t&&e.entity_id.startsWith(`number.`)).map(e=>e.entity_id),r=n.filter(e=>/valve|opening|closing|ventil|vanne/.test(e));return r.length?r:n}_detectValvePair(e){for(let t of e){if(!t.includes(`opening`))continue;let n=t.replace(/opening/g,`closing`);if(e.includes(n))return[t,n]}return null}_onValveToggle(e,t){this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode,t&&([r.valve_opening_entity,r.valve_closing_entity]=t),r}))}_onValveOpeningChange(e,t,n){let r=t.replace(/opening/g,`closing`),i=r!==t&&n.includes(r)?r:``;this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?(r.valve_opening_entity=t,!r.valve_closing_entity&&i&&(r.valve_closing_entity=i),r):(delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode,r)}))}_onValveClosingChange(e,t){this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?r.valve_closing_entity=t:delete r.valve_closing_entity,r}))}_onValveClosingModeChange(e,t){let n=this.devices.find(t=>t.entity_id===e)?.valve_closing_mode;(t===`closing_degree`||t===`idle_opening`)&&t!==(n??`closing_degree`)&&this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t===`idle_opening`?r.valve_closing_mode=`idle_opening`:delete r.valve_closing_mode,r}))}_onHeatingSystemTypeChange(e){this._showBoostHint=!0;let t=this.devices.map(t=>t.type===`trv`?{...t,heating_system_type:e}:t);this._fireDeviceChanged(t)}_fireDeviceChanged(e){this.dispatchEvent(new CustomEvent(`device-changed`,{detail:{devices:e},bubbles:!0,composed:!0}))}_onEntityPicked(e){let t=e.detail?.value,n=e.target;n.value=``,t&&t.startsWith(`climate.`)&&this._addDevice(t)}};I([w({attribute:!1})],H.prototype,`hass`,void 0),I([w({attribute:!1})],H.prototype,`area`,void 0),I([w({attribute:!1})],H.prototype,`devices`,void 0),I([w({type:Array})],H.prototype,`compressorGroups`,void 0),I([w({type:String})],H.prototype,`selectedTempSensor`,void 0),I([w({attribute:!1})],H.prototype,`valveProtectionExclude`,void 0),I([w({type:Boolean})],H.prototype,`valveProtectionEnabled`,void 0),I([w({type:Boolean})],H.prototype,`coilDryEnabledGlobal`,void 0),I([w({type:Number})],H.prototype,`coilDryMinutesGlobal`,void 0),I([w({type:String})],H.prototype,`coilDryModeGlobal`,void 0),I([w({type:String})],H.prototype,`coilDryFanModeGlobal`,void 0),I([w({type:Boolean})],H.prototype,`editing`,void 0),I([w({type:String})],H.prototype,`focusEntity`,void 0),I([T()],H.prototype,`_showBoostHint`,void 0),I([T()],H.prototype,`_selectedThermostats`,void 0),I([T()],H.prototype,`_selectedCoolingDevices`,void 0),I([T()],H.prototype,`_heatingSystemType`,void 0),I([T()],H.prototype,`_selectedForEdit`,void 0),I([T()],H.prototype,`_detailOpen`,void 0),I([T()],H.prototype,`_narrow`,void 0),I([T()],H.prototype,`_confirmRemove`,void 0),H=I([C(`rs-device-section`)],H);var Qi=8e3;function $i(e,t,n,r){e.dispatchEvent(new CustomEvent(`hass-notification`,{detail:{message:t,duration:Qi,...r?{action:{text:D(`common.undo`,n),action:r}}:{}},bubbles:!0,composed:!0}))}function ea(e,t=Date.now()){if(e==null||typeof e==`boolean`)return null;let n=null;if(typeof e==`number`&&Number.isFinite(e))n=(e>1e11?e/1e3:e)*1e3;else if(typeof e==`string`&&e.trim()){let t=Date.parse(e);Number.isFinite(t)&&(n=t)}return n==null?null:Math.max(0,(t-n)/1e3)}function ta(e,t=Date.now()){if(!e)return null;let n=ea(e.attributes?.last_seen,t);if(n!=null)return n;let r=e.last_reported??e.last_updated;if(!r)return null;let i=Date.parse(r);return Number.isFinite(i)?Math.max(0,(t-i)/1e3):null}S(),E(),L();var na=[`occupancy`,`motion`,`presence`],ra=[`window`,`door`,`opening`],ia=[`sensor`,`binary_sensor`,`switch`,`input_boolean`,`water_heater`],aa=[``,`power`,`binary`,`energy`],oa=[`volatile_organic_compounds`,`volatile_organic_compounds_parts`,`aqi`],sa=[`fan`,`switch`,`input_boolean`],ca={temp:`temperature_sensor`,humidity:`humidity_sensor`,co2:`co2_sensor`,voc:`voc_sensor`,ventilation:`ventilation_entity`},la={humidity:{primary:`humidity_sensor`,backups:`backup_humidity_sensors`,numeric:!0,unit:`%`,min:-20,max:20,step:.5},co2:{primary:`co2_sensor`,backups:`backup_co2_sensors`,numeric:!0,unit:`ppm`,min:-500,max:500,step:10},voc:{primary:`voc_sensor`,backups:`backup_voc_sensors`,numeric:!0,unit:``,min:-1e3,max:1e3,step:1},ancillary:{list:`ancillary_sources`,numeric:!0,unit:``,min:-1e3,max:1e3,step:1},occupancy:{list:`occupancy_sensors`,numeric:!1,unit:``,min:0,max:0,step:1},window:{list:`window_sensors`,numeric:!1,unit:``,min:0,max:0,step:1},ventilation:{primary:`ventilation_entity`,backups:`backup_ventilation_sensors`,numeric:!1,unit:``,min:0,max:0,step:1}},U=class extends x{constructor(...e){super(...e),this.temperatureSensor=``,this.humiditySensor=``,this.backupTemperatureSensors=[],this.sensorCalibration={},this.sensorCalibrateFrom={},this.sensorAutoCalibrate=!0,this.sensorFrozenCheck=null,this.backupHumiditySensors=[],this.backupCo2Sensors=[],this.backupVocSensors=[],this.backupVentilationSensors=[],this.sensorGroups={},this.sensorFrozenCheckEnabled=!1,this.sensorAutoCalibrateEnabled=!0,this.occupancySensors=new Set,this.occupancyEcoEnabled=!1,this.occupancyEcoDelay=15,this.occupancyManualEnabled=!1,this.occupancyManualResumeDelay=15,this.windowSensors=new Set,this.windowOpenDelay=0,this.windowCloseDelay=0,this.ancillarySources=[],this.co2Sensor=``,this.co2Threshold=St,this.vocSensor=``,this.vocThreshold=null,this.ventilationEntity=``,this.heatingSystemType=``,this.editing=!1,this.outdoor=!1,this.language=`en`,this._pickerFor=null,this._calFromOpen={},this._focusKind=null,this._areaIds=new Set}static{this.styles=[F,er,Li,l`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
        container-type: inline-size;
      }

      .temp-backup {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        margin-top: var(--rs-space-3);
      }

      .backup-heading {
        font-size: 0.85em;
        opacity: 0.8;
      }

      .cal-row {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        /* tucks the control under the row it belongs to */
        margin: calc(-1 * var(--rs-space-2)) var(--rs-space-2) var(--rs-space-1) var(--rs-space-4);
      }

      .cal-row rs-number-field,
      .cal-row ha-select {
        flex: 1;
        min-width: 0;
      }

      .cal-note {
        font-size: 0.8em;
        opacity: 0.7;
        white-space: nowrap;
      }

      .backup-order {
        opacity: 0.6;
        font-size: 0.8em;
        min-width: 2ch;
      }

      .backup-name {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .src-table {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-2);
      }

      .src-row {
        display: flex;
        align-items: baseline;
        gap: var(--rs-space-2);
        opacity: 0.75;
      }

      .src-row.src-active {
        opacity: 1;
        font-weight: 500;
      }

      .src-val {
        font-variant-numeric: tabular-nums;
      }

      .src-off,
      .src-age {
        font-size: 0.8em;
        opacity: 0.85;
      }

      .group-title ha-icon {
        --mdc-icon-size: 18px;
        margin-inline-end: var(--rs-space-1);
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .picker {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .picker ha-entity-picker {
        flex: 1;
        min-width: 0;
      }

      .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }

      @container (max-width: 520px) {
        .pair {
          grid-template-columns: 1fr;
        }
      }
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=[this.windowOpenDelay?`${D(`devices.window_open_delay`,e)}: ${this.windowOpenDelay} s`:``,this.windowCloseDelay?`${D(`devices.window_close_delay`,e)}: ${this.windowCloseDelay} s`:``].filter(Boolean),n=this.occupancySensors.size===0?``:this.occupancyManualEnabled?D(`devices.occupancy_manual_view`,e,{time:jt(this.occupancyManualResumeDelay,e)}):this.occupancyEcoEnabled?D(`devices.occupancy_eco_view`,e,{time:jt(this.occupancyEcoDelay,e)}):``;return v`
      ${this.temperatureSensor?this._row(this.temperatureSensor,`mdi:thermometer`,this.temperatureSensor.startsWith(`climate.`)?`${D(`detail.sensors.temperature`,e)} · ${D(`sensors.device_sensor`,e)}`:D(`detail.sensors.temperature`,e),this._tempValue(this.temperatureSensor)):v`<rs-list-row
              clickable
              chevron
              icon="mdi:thermometer-off"
              .heading=${D(`detail.sensors.temperature`,e)}
              .secondary=${D(this.outdoor?`sensors.outdoor_no_temperature`:`detail.sensors.no_temperature`,e)}
              @row-click=${this._fireEdit}
            ></rs-list-row>`}
      ${this.humiditySensor?this._row(this.humiditySensor,`mdi:water-percent`,D(`detail.sensors.humidity`,e),this._humidityValue(this.humiditySensor)):b}
      ${this.outdoor?b:this._renderControlRows(t,n)}
      ${this.outdoor?b:this._renderAirRows()}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`detail.sensors.add`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>
    `}_renderControlRows(e,t){let n=this.hass.language;return v`
      ${[...this.windowSensors].map(t=>{let r=this.hass.states[t]?.state===`on`;return this._row(t,r?`mdi:window-open-variant`:`mdi:window-closed-variant`,[D(`detail.sensors.window`,n),...e].join(` · `),this._binaryValue(t,`detail.sensors.open`,`detail.sensors.closed`),r?`var(--rs-warn)`:``)})}
      ${[...this.occupancySensors].map(e=>{let r=this.hass.states[e]?.state===`on`;return this._row(e,`mdi:motion-sensor`,[D(`detail.sensors.occupancy`,n),t].filter(Boolean).join(` · `),this._binaryValue(e,`detail.sensors.occupied`,`detail.sensors.free`),r?`var(--rs-ok)`:``)})}
      ${this.ancillarySources.map(e=>this._row(e.entity_id,`mdi:heat-wave`,[D(`detail.sensors.ancillary`,n),this._ancillaryKindNote(e,n)].filter(Boolean).join(` · `),this._auxValue(e),this._auxActive(e)?`var(--rs-warn)`:``))}
    `}_ancillaryKindNote(e,t){let n=e.kind||D(`sensors.ancillary_kind_auto`,t);return e.nominal_w?`${n} · ${Math.round(e.nominal_w)} W`:n}_auxActive(e){let t=this.hass.states[e.entity_id]?.state;return t==null||t===`unavailable`||t===`unknown`?!1:e.kind===`power`||e.kind===`energy`?this._auxDuty(e)>.03:[`on`,`heating`,`active`,`running`,`boosting`,`drying`].includes(String(t))}_auxDuty(e){let t=Number(this.hass.states[e.entity_id]?.state);if(!Number.isFinite(t)||!e.nominal_w)return 0;let n=String(this.hass.states[e.entity_id]?.attributes?.unit_of_measurement??`W`).toLowerCase(),r=n===`kw`?t*1e3:n===`mw`?t*1e6:t;return Math.min(1,r/e.nominal_w)}_auxValue(e){if(e.kind===`energy`)return``;let t=this.hass.states[e.entity_id]?.state;return t==null||t===`unavailable`||t===`unknown`?``:e.kind===`power`?`${this._numberValue(e.entity_id)}`:this._binaryValue(e.entity_id,`sensors.ancillary_running`,`sensors.ancillary_idle`)}_renderAuxSettings(e){return v`${this.ancillarySources.map(t=>v`
      <div class="cal-row">
        <label class="backup-heading">${this._entityName(t.entity_id)}</label>
        <select
          aria-label=${D(`sensors.ancillary_kind`,e)}
          @change=${e=>this._updateAux(t.entity_id,{kind:R(e)})}
        >
          ${aa.map(n=>v`<option value=${n} ?selected=${t.kind===n}>
                ${D(n===``?`sensors.ancillary_kind_auto`:`sensors.ancillary_kind_${n}`,e)}
              </option>`)}
        </select>
        <rs-number-field
          .label=${D(`sensors.ancillary_nominal`,e)}
          suffix="W"
          .min=${0}
          .max=${2e4}
          .step=${100}
          .value=${t.nominal_w}
          @value-changed=${e=>this._updateAux(t.entity_id,{nominal_w:e.detail.value})}
        ></rs-number-field>
      </div>
    `)}`}_renderAirRows(){let e=this.hass.language,t=this.live?.air_quality_bad?this.live.air_quality_reason:null,n=this.vocThreshold==null?D(`sensors.voc_not_judged`,e):``;return v`
      ${this.co2Sensor?this._row(this.co2Sensor,`mdi:molecule-co2`,[D(`detail.sensors.co2`,e),t===`co2`?D(`sensors.air_bad`,e):``].filter(Boolean).join(` · `),this._numberValue(this.co2Sensor),t===`co2`?`var(--rs-warn)`:``):b}
      ${this.vocSensor?this._row(this.vocSensor,`mdi:air-filter`,[D(`detail.sensors.voc`,e),t===`voc`?D(`sensors.air_bad`,e):n].filter(Boolean).join(` · `),this._numberValue(this.vocSensor),t===`voc`?`var(--rs-warn)`:``):b}
      ${this.ventilationEntity&&(this.co2Sensor||this.vocSensor)?this._row(this.ventilationEntity,`mdi:fan`,[D(`detail.sensors.ventilation`,e),this.live?.ventilation_active?D(`sensors.ventilation_running`,e):``].filter(Boolean).join(` · `),this._onOffValue(this.ventilationEntity),this.live?.ventilation_active?`var(--rs-ok)`:``):b}
    `}_row(e,t,n,r,i=``){let a=this.hass.states[e]?.attributes?.friendly_name||e;return v`<rs-list-row
      clickable
      chevron
      .icon=${t}
      .iconColor=${i}
      icon-label=${D(`detail.more_info`,this.hass.language)}
      .heading=${a}
      .secondary=${n}
      .value=${r}
      @row-click=${this._fireEdit}
      @icon-click=${()=>qn(this,e)}
    ></rs-list-row>`}_tempValue(e){let t=this.hass.states[e],n=e.startsWith(`climate.`)?t?.attributes?.current_temperature:t?.state,r=Number(n);return n==null||n===``||!Number.isFinite(r)?t?D(`detail.devices.unavailable`,this.hass.language):``:`${k(r,1)}\u00a0${j(this.hass)}`}_humidityValue(e){let t=this.hass.states[e],n=Number(t?.state);return t?.state!=null&&t.state!==``&&Number.isFinite(n)?A(n):t?D(`detail.devices.unavailable`,this.hass.language):``}_numberValue(e){let t=this.hass.states[e],n=Number(t?.state);if(t?.state==null||t.state===``||!Number.isFinite(n))return t?D(`detail.devices.unavailable`,this.hass.language):``;let r=t.attributes?.unit_of_measurement;return[k(n,0,Math.abs(n)<10?2:0),r].filter(Boolean).join(`\xA0`)}_onOffValue(e){let t=this.hass.states[e]?.state;return D(t===`on`?`detail.on`:t===`off`?`detail.off`:`detail.devices.unavailable`,this.hass.language)}_binaryValue(e,t,n){let r=this.hass.states[e]?.state;return D(r===`on`?t:r===`off`?n:`detail.devices.unavailable`,this.hass.language)}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}updated(e){if(e.has(`_pickerFor`)&&e.get(`_pickerFor`)!==void 0&&this._focusPicker(e.get(`_pickerFor`)),!this._focusKind||!this.editing||![`temperatureSensor`,`humiditySensor`,`occupancySensors`,`windowSensors`,`co2Sensor`,`vocSensor`,`ventilationEntity`].some(t=>e.has(t)))return;let t=this.renderRoot.querySelector(`section[data-kind="${this._focusKind}"]`);this._focusKind=null;let n=t?.querySelector(`rs-list-row[clickable], rs-icon-button`);n?.updateComplete?.then(()=>n.focus())}_accepts(e,t){let n=this.hass.states[t]?.attributes??{},r=t.split(`.`)[0],i=n.device_class;switch(e){case`temp`:return r===`sensor`&&i===`temperature`||r===`climate`&&n.current_temperature!=null||r===`input_number`&&n.unit_of_measurement!==`%`;case`humidity`:return r===`sensor`&&i===`humidity`||r===`input_number`&&n.unit_of_measurement===`%`;case`occupancy`:return r===`binary_sensor`&&na.includes(i??``)||r===`input_boolean`;case`window`:return r===`binary_sensor`&&ra.includes(i??``);case`co2`:return r===`sensor`&&i===`carbon_dioxide`;case`voc`:return r===`sensor`&&(oa.includes(i??``)||!i&&/voc/i.test(t));case`ventilation`:return sa.includes(r);case`ancillary`:return ia.includes(r)}}_single(e){return{temp:this.temperatureSensor,humidity:this.humiditySensor,co2:this.co2Sensor,voc:this.vocSensor,ventilation:this.ventilationEntity}[e]}_assigned(e){return e===`occupancy`||e===`window`?[...e===`occupancy`?this.occupancySensors:this.windowSensors]:e===`ancillary`?this.ancillarySources.map(e=>e.entity_id):e===`temp`?this._tempRanked():la[e]?.list?this._assignedList(e):[this._groupPrimary(e),...this._groupBackups(e)].filter(Boolean)}_assignedList(e){return e===`ancillary`?this.ancillarySources.map(e=>e.entity_id):[...e===`occupancy`?this.occupancySensors:this.windowSensors]}_groupPrimary(e){return this._single(e)}_groupBackups(e){switch(e){case`humidity`:return this.backupHumiditySensors??[];case`co2`:return this.backupCo2Sensors??[];case`voc`:return this.backupVocSensors??[];case`ventilation`:return this.backupVentilationSensors??[];default:return[]}}_commitGroupRanked(e,t){let n=e===`temp`?void 0:la[e];if(n?.list){if(e===`ancillary`){let e=new Map(this.ancillarySources.map(e=>[e.entity_id,e]));this._commitAux(t.map(t=>e.get(t)??{entity_id:t,kind:``,nominal_w:0,label:``}))}else this._fireSensorChanged(n.list,[...t])}else n?.primary&&n?.backups&&(this._fireSensorChanged(n.primary,t[0]??``),this._fireSensorChanged(n.backups,t.slice(1)))}_moveGroup(e,t,n){let r=[...this._assigned(e)],i=t+n;i<0||i>=r.length||([r[t],r[i]]=[r[i],r[t]],e===`temp`?this._commitRanked(r):this._commitGroupRanked(e,r))}_removeGroup(e,t){let n=[...this._assigned(e)];n.splice(t,1),e===`temp`?this._commitRanked(n):this._commitGroupRanked(e,n)}_groupDetail(e,t){return this.live?.sensor_groups?.[e]?.details?.find(e=>e.entity===t)}_groupSwitch(e,t){let n=this.sensorGroups[e]?.[t];return typeof n==`boolean`?n:t===`frozen_check`&&typeof this.sensorFrozenCheck==`boolean`?this.sensorFrozenCheck:t===`auto_calibrate`&&typeof this.sensorAutoCalibrate==`boolean`?this.sensorAutoCalibrate:t===`frozen_check`?this.sensorFrozenCheckEnabled:this.sensorAutoCalibrateEnabled}_setGroupSwitch(e,t,n){this._setGroupConfig(e,{[t]:n})}_setGroupConfig(e,t){let n={...this.sensorGroups,[e]:{...this.sensorGroups[e]??{},...t}};this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_groups`,value:n},bubbles:!0,composed:!0}))}_tempRanked(){return[this.temperatureSensor,...this.backupTemperatureSensors??[]].filter(Boolean)}_renderEditMode(){let e=It(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>!e.substring(e.indexOf(`.`)+1).startsWith(`thermalaccountant_`));this._areaIds=new Set(e);let t=t=>this.hass?.states?e.filter(e=>!e.startsWith(`input_number.`)&&(t!==`ventilation`||e.startsWith(`fan.`))&&this._accepts(t,e)):[],n=this.hass.language;return v`
      ${this._renderKind(`temp`,t(`temp`),this._renderTempTail(n),this._renderTempNote(n))}
      ${this._renderKind(`humidity`,t(`humidity`),b)}
      ${this.outdoor?b:v`${this._renderKind(`window`,t(`window`),this._renderWindowSettings(n))}
            ${this._renderKind(`occupancy`,t(`occupancy`),this._renderOccupancySettings(n))}
            ${this._renderKind(`co2`,t(`co2`),this._renderCo2Settings(n))}
            ${this._renderKind(`voc`,t(`voc`),this._renderVocSettings(n))}
            ${this.outdoor?b:this._renderKind(`ancillary`,t(`ancillary`),this.ancillarySources.length?this._renderAuxSettings(n):b,v`<p class="note">${D(`sensors.ancillary_note`,n)}</p>`)}
            ${this.co2Sensor||this.vocSensor||this.ventilationEntity?this._renderKind(`ventilation`,t(`ventilation`),b,v`<p class="note">${D(`sensors.ventilation_note`,n)}</p>`):b}`}
    `}_focusPicker(e){let t=this._pickerFor??e;if(!t||this._focusKind)return;let n=this.renderRoot.querySelector(`section[data-kind="${t}"]`)?.querySelector(this._pickerFor?`ha-entity-picker`:`rs-list-row[variant=primary]`);n?.updateComplete?.then(()=>typeof n.open==`function`?n.open():n.focus())}_kindMeta(e){switch(e){case`temp`:return{icon:`mdi:thermometer`,title:`detail.sensors.temperature`,info:`sensors.temp_info`};case`humidity`:return{icon:`mdi:water-percent`,title:`detail.sensors.humidity`,info:`sensors.humidity_info`};case`window`:return{icon:`mdi:window-open-variant`,title:`detail.sensors.window`,info:`sensors.window_info`};case`occupancy`:return{icon:`mdi:motion-sensor`,title:`detail.sensors.occupancy`,info:`sensors.occupancy_info`};case`co2`:return{icon:`mdi:molecule-co2`,title:`detail.sensors.co2`,info:`sensors.co2_info`};case`voc`:return{icon:`mdi:air-filter`,title:`detail.sensors.voc`,info:`sensors.voc_info`};case`ventilation`:return{icon:`mdi:fan`,title:`detail.sensors.ventilation`,info:`sensors.ventilation_info`};case`ancillary`:return{icon:`mdi:heat-wave`,title:`detail.sensors.ancillary`,info:`sensors.ancillary_info`}}}_renderKind(e,t,n,r=b){let i=this.hass.language,a=this._kindMeta(e),o=this._assigned(e),s=e!==`occupancy`&&e!==`window`,c=t.filter(e=>!o.includes(e));return v`<section class="group" data-kind=${e}>
      <h4 class="group-title">
        <ha-icon .icon=${a.icon} aria-hidden="true"></ha-icon>
        ${D(a.title,i)}
        <rs-info-icon .text=${D(a.info,i)}></rs-info-icon>
      </h4>
      ${r}
      <div class="rows">
        ${o.map((t,n)=>e===`temp`?[this._renderTempRow(t,n,o.length,i),this._renderCalibration(t,i)]:[this._renderAssigned(e,t,n,o.length,i,this._areaIds.has(t)),la[e]?.numeric?this._renderGroupCalibration(e,t,i):b])}
        ${!o.length&&e!==`temp`?v`<p class="note">
                ${D(e===`ventilation`?`sensors.no_ventilation`:`sensors.none_assigned`,i)}
              </p>`:b}
        ${c.map(t=>v`<rs-list-row
              clickable
              plain-icon
              icon="mdi:plus"
              .heading=${this._entityName(t)}
              .secondary=${D(e===`temp`||s&&o.length?`sensors.add_backup`:`detail.devices.add_suggestion`,i)}
              .value=${this._kindValue(e,t)}
              @row-click=${()=>this._add(e,t)}
            ></rs-list-row>`)}
        ${this._renderPicker(e)}
      </div>
      ${n}${e===`temp`?b:this._renderGroupTail(e,i)}
    </section>`}_renderAssigned(e,t,n,r,i,a){let o=this._entityName(t),s=this.hass.states[t]?.state===`on`,c=this._groupDetail(e,t),l=this.live?.sensor_groups?.[e]?.suspended?.[t]??c?.suspended,u=l||e===`window`&&s?`var(--rs-warn)`:e===`occupancy`&&s?`var(--rs-ok)`:``,d=e===`window`?s?`mdi:window-open-variant`:`mdi:window-closed-variant`:this._kindMeta(e).icon;return v`<rs-list-row
      single-line
      .icon=${d}
      .iconColor=${u}
      icon-label=${D(`detail.more_info`,i)}
      .heading=${o}
      .secondary=${[`#${n+1}`,t,l?D(`sensors.suspended_reason`,i,{reason:this.live?.sensor_groups?.[e]?.suspended?.[t]??``}):``,a?``:D(`devices.other_area`,i)].filter(Boolean).join(` · `)}
      .value=${this._kindValue(e,t)}
      @icon-click=${()=>qn(this,t)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${D(`common.move_up_named`,i,{name:o})}
        ?disabled=${n===0}
        @click=${()=>this._moveGroup(e,n,-1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${D(`common.move_down_named`,i,{name:o})}
        ?disabled=${n===r-1}
        @click=${()=>this._moveGroup(e,n,1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${D(`common.remove_named`,i,{name:o})}
        @click=${()=>this._removeGroup(e,n)}
      ></rs-icon-button>
    </rs-list-row>`}_renderGroupCalibration(e,t,n){let r=la[e];if(!r?.numeric)return b;let i=this.sensorGroups[e]??{},a=this._groupDetail(e,t),o=i.calibration?.[t],s=a?.learned||a?.learned_raw||0,c=o??(Math.abs(s)>=.05?Number(s.toFixed(1)):null),l=i.calibrate_from?.[t]??``,u=`${e}:${t}`;if(this._calFromOpen[u]??l!==``){let r=this._assigned(e).filter(e=>e!==t);return l&&!r.includes(l)&&r.push(l),v`<div class="cal-row">
        <ha-select
          .label=${D(`sensors.calibrate_from`,n)}
          .options=${[{value:``,label:D(`sensors.calibrate_from_clear`,n)},...r.map(e=>({value:e,label:this._entityName(e)}))]}
          .value=${l}
          naturalMenuWidth
          @selected=${n=>this._pickGroupCalibrateFrom(e,t,R(n))}
          @closed=${e=>e.stopPropagation()}
        ></ha-select>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${D(`sensors.calibration`,n)}
          @click=${()=>{this._calFromOpen={...this._calFromOpen,[u]:!1}}}
        ></rs-icon-button>
      </div>`}return v`<div class="cal-row">
      <rs-number-field
        .label=${D(`sensors.calibration`,n)}
        .info=${D(`sensors.calibration_info`,n)}
        .hint=${D(`sensors.calibration_hint`,n)}
        suffix=${r.unit}
        allow-empty
        .min=${r.min}
        .max=${r.max}
        .step=${r.step}
        .value=${c}
        @value-changed=${n=>this._setGroupCalibration(e,t,n.detail.value)}
      ></rs-number-field>
      <rs-icon-button
        size="sm"
        icon="mdi:target-variant"
        .label=${D(`sensors.calibrate_from`,n)}
        ?disabled=${this._assigned(e).length<2}
        @click=${()=>{this._calFromOpen={...this._calFromOpen,[u]:!0}}}
      ></rs-icon-button>
    </div>`}_setGroupCalibration(e,t,n){let r={...(this.sensorGroups[e]??{}).calibration??{}};n==null||n===0?delete r[t]:r[t]=n,this._setGroupConfig(e,{calibration:r}),(n==null||n===0)&&this._groupDetail(e,t)?.learned_n&&this._resetLearned(t)}_pickGroupCalibrateFrom(e,t,n){let r={...(this.sensorGroups[e]??{}).calibrate_from??{}};!n||n===t?delete r[t]:r[t]=n,this._calFromOpen={...this._calFromOpen,[`${e}:${t}`]:!1},this._setGroupConfig(e,{calibrate_from:r})}_renderGroupTail(e,t){let n=e===`temp`||la[e]?.numeric;return v`<div class="temp-backup">
      ${n?v`<rs-list-row
              switch
              wrap
              .heading=${D(`sensors.auto_calibrate`,t)}
              .secondary=${D(`sensors.auto_calibrate_info`,t)}
              .checked=${this._groupSwitch(e,`auto_calibrate`)}
              @toggle-changed=${t=>this._setGroupSwitch(e,`auto_calibrate`,t.detail)}
            ></rs-list-row>`:b}
      <rs-list-row
        switch
        wrap
        .heading=${D(`sensors.frozen_check`,t)}
        .secondary=${D(`sensors.frozen_check_info`,t)}
        .checked=${this._groupSwitch(e,`frozen_check`)}
        @toggle-changed=${t=>this._setGroupSwitch(e,`frozen_check`,t.detail)}
      ></rs-list-row>
    </div>`}_renderTempRow(e,t,n,r){let i=this._entityName(e),a=this.live?.sensor_suspended?.[e];return v`<rs-list-row
      single-line
      .icon=${this._kindMeta(`temp`).icon}
      .iconColor=${a?`var(--rs-warn)`:``}
      icon-label=${D(`detail.more_info`,r)}
      .heading=${i}
      .secondary=${[`#${t+1}`,e,a?D(`sensors.suspended_reason`,r,{reason:a}):this._reportedAgo(e,r),e.startsWith(`climate.`)?D(`sensors.device_sensor`,r):``,this._areaIds.has(e)?``:D(`devices.other_area`,r)].filter(Boolean).join(` · `)}
      .value=${this._tempValue(e)}
      @icon-click=${()=>qn(this,e)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${D(`common.move_up_named`,r,{name:i})}
        ?disabled=${t===0}
        @click=${()=>this._moveTemp(t,-1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${D(`common.move_down_named`,r,{name:i})}
        ?disabled=${t===n-1}
        @click=${()=>this._moveTemp(t,1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${D(`common.remove_named`,r,{name:i})}
        @click=${()=>{this._focusKind=`temp`,this._removeTemp(t)}}
      ></rs-icon-button>
    </rs-list-row>`}_renderCalibration(e,t){let n=this.sensorCalibrateFrom[e]??``,r=this._calFromOpen[e]??n!==``,i=this._sourceDetail(e);return r?v`<div class="cal-row">
        <ha-select
          .label=${D(`sensors.calibrate_from`,t)}
          .options=${this._calibrateFromOptions(e,n,t)}
          .value=${n}
          naturalMenuWidth
          @selected=${t=>this._pickCalibrateFrom(e,R(t))}
          @closed=${e=>e.stopPropagation()}
        ></ha-select>
        ${this._calNote(e,i,n,t)}
        <rs-info-icon .text=${D(`sensors.calibrate_from_info`,t)}></rs-info-icon>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${D(`sensors.calibration`,t)}
          @click=${()=>{this._calFromOpen={...this._calFromOpen,[e]:!1}}}
        ></rs-icon-button>
      </div>`:v`<div class="cal-row">
      <rs-number-field
        .label=${D(`sensors.calibration`,t)}
        .info=${D(`sensors.calibration_info`,t)}
        .hint=${D(`sensors.calibration_hint`,t)}
        suffix=${j(this.hass)}
        allow-empty
        .min=${-18}
        .max=${18}
        .step=${.1}
        .value=${this.sensorCalibration[e]==null?Math.abs(this._learnedInForce(e))>=.05?Number(N(this._learnedInForce(e),this.hass).toFixed(1)):null:N(this.sensorCalibration[e],this.hass)}
        @value-changed=${t=>this._setCalibration(e,t.detail.value==null?null:rn(t.detail.value,this.hass))}
      ></rs-number-field>
      <rs-icon-button
        size="sm"
        icon="mdi:target-variant"
        .label=${D(`sensors.calibrate_from`,t)}
        ?disabled=${this._tempRanked().length<2}
        @click=${()=>{this._calFromOpen={...this._calFromOpen,[e]:!0}}}
      ></rs-icon-button>
    </div>`}_calibrateFromOptions(e,t,n){let r=this._tempRanked().filter(t=>t!==e);return t&&!r.includes(t)&&r.push(t),[{value:``,label:D(`sensors.calibrate_from_clear`,n)},...r.map(e=>{let t=this._sourceDetail(e);return this._isLive(t)?{value:e,label:this._entityName(e)}:{value:e,label:`${this._entityName(e)} (${D(`sensors.calibrate_from_stale`,n)})`,disabled:!0}})]}_sourceDetail(e){return(this.live?.temp_source_details??[]).find(t=>t.entity===e)}_reportedAgo(e,t){let n=this._sourceDetail(e),r=n?.age_min==null?ta(this.hass.states[e]):n.age_min*60;if(r==null)return D(`sensors.no_report`,t);let i=r/60;return i<1?D(`sensors.reported_now`,t):D(`sensors.reported_ago`,t,{time:jt(i,t)})}_isLive(e){return e!=null&&!e.suspended&&e.value!=null&&e.age_min!=null&&e.age_min<=5}_pickCalibrateFrom(e,t){if(!t){let t={...this.sensorCalibrateFrom??{}};delete t[e],this._calFromOpen={...this._calFromOpen,[e]:!1},this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibrate_from`,value:t},bubbles:!0,composed:!0}));return}if(t===e)return;let n=this._sourceDetail(t);if(!this._isLive(n))return;let r=this._sourceDetail(e),i={...this.sensorCalibrateFrom??{}};i[e]=t;let a={...this.sensorCalibration??{}};if(r&&r.value!=null){let t=Math.max(-10,Math.min(10,(a[e]??0)+n.value-r.value));a[e]=Math.round(t*10)/10}this._calFromOpen={...this._calFromOpen,[e]:!1},this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibrate_from`,value:i},bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibration`,value:a},bubbles:!0,composed:!0}))}_calNote(e,t,n,r){let i=(t?.manual??this.sensorCalibration[e]??0)+(t&&(t.learned||t.learned_raw)||0),a=`${i>0?`+`:``}${N(i,this.hass).toFixed(1)}`,o=t&&t.learned_n>0&&t.learned_n<3?` · ${t.learned_n}/3`:``;return v`<span class="cal-note"
      >${n?D(`sensors.calibrate_from_note`,r,{offset:`${a}${o}`,name:this._entityName(n)}):`(${a}${o})`}</span
    >`}_renderPicker(e){let t=this.hass.language,n=D(this._assigned(e).length?`sensors.choose_other`:`sensors.choose`,t);if(this._pickerFor!==e)return v`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:magnify"
        .heading=${n}
        @row-click=${()=>{this._pickerFor=e}}
      ></rs-list-row>`;let r={temp:[`sensor`,`climate`,`input_number`],humidity:[`sensor`,`input_number`],occupancy:[`binary_sensor`,`input_boolean`],window:[`binary_sensor`],co2:[`sensor`],voc:[`sensor`],ventilation:sa,ancillary:ia}[e];return v`<div class="picker">
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${r}
        .entityFilter=${t=>!t.entity_id.substring(t.entity_id.indexOf(`.`)+1).startsWith(`thermalaccountant_`)&&!this._assigned(e).includes(t.entity_id)&&this._accepts(e,t.entity_id)}
        .value=${``}
        .autofocus=${!0}
        .label=${n}
        @value-changed=${t=>{let n=t.detail?.value;t.target.value=``,n&&this._add(e,n)}}
      ></ha-entity-picker>
      <rs-icon-button
        size="sm"
        icon="mdi:close"
        .label=${D(`common.close`,t)}
        @click=${()=>{this._pickerFor=null}}
      ></rs-icon-button>
    </div>`}_kindValue(e,t){return e===`temp`?this._tempValue(t):e===`humidity`?this._humidityValue(t):e===`co2`||e===`voc`?this._numberValue(t):e===`ventilation`?this._onOffValue(t):e===`window`?this._binaryValue(t,`detail.sensors.open`,`detail.sensors.closed`):this._binaryValue(t,`detail.sensors.occupied`,`detail.sensors.free`)}_entityName(e){return this.hass.states[e]?.attributes?.friendly_name||e}_renderTempNote(e){let t=this.outdoor?`sensors.outdoor_note`:this.temperatureSensor?this.temperatureSensor.startsWith(`climate.`)?`sensors.device_sensor_note`:`sensors.full_control_note`:`detail.sensors.no_temperature`;return v`<p class="note">${D(t,e)}</p>`}_renderWindowSettings(e){return this.windowSensors.size===0?b:v`
      <div class="pair">
        <rs-number-field
          .label=${D(`devices.window_open_delay`,e)}
          .info=${D(`sensors.window_open_delay_info`,e)}
          suffix="s"
          .min=${0}
          .value=${this.windowOpenDelay}
          @value-changed=${e=>this._fireSensorChanged(`window_open_delay`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${D(`devices.window_close_delay`,e)}
          .info=${D(`sensors.window_close_delay_info`,e)}
          suffix="s"
          .min=${0}
          .value=${this.windowCloseDelay}
          @value-changed=${e=>this._fireSensorChanged(`window_close_delay`,e.detail.value)}
        ></rs-number-field>
      </div>
      ${this.heatingSystemType===`underfloor`&&this.windowOpenDelay<300?v`<p class="note warn">
              <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
              <span>${D(`devices.underfloor_delay_hint`,e)}</span>
            </p>`:b}
    `}_renderOccupancySettings(e){return this.occupancySensors.size===0?b:v`
      <rs-list-row
        switch
        wrap
        .heading=${D(`devices.occupancy_eco`,e)}
        .checked=${this.occupancyEcoEnabled}
        @toggle-changed=${e=>this._onOccupancyModeToggle(`eco`,e.detail)}
      >
        <rs-info-icon slot="end" .text=${D(`sensors.occupancy_eco_info`,e)}></rs-info-icon>
      </rs-list-row>
      ${this.occupancyEcoEnabled?v`<rs-number-field
              .label=${D(`devices.occupancy_eco_delay`,e)}
              .info=${D(`sensors.occupancy_eco_delay_info`,e)}
              suffix="min"
              .min=${5}
              .max=${240}
              .value=${this.occupancyEcoDelay}
              @value-changed=${e=>this._fireSensorChanged(`occupancy_eco_delay`,e.detail.value)}
            ></rs-number-field>`:b}
      <rs-list-row
        switch
        wrap
        .heading=${D(`devices.occupancy_manual`,e)}
        .checked=${this.occupancyManualEnabled}
        @toggle-changed=${e=>this._onOccupancyModeToggle(`manual`,e.detail)}
      >
        <rs-info-icon
          slot="end"
          .text=${D(`sensors.occupancy_manual_info`,e)}
        ></rs-info-icon>
      </rs-list-row>
      ${this.occupancyManualEnabled?v`<rs-number-field
              .label=${D(`devices.occupancy_manual_delay`,e)}
              .info=${D(`sensors.occupancy_manual_delay_info`,e)}
              suffix="min"
              .min=${1}
              .max=${240}
              .value=${this.occupancyManualResumeDelay}
              @value-changed=${e=>this._fireSensorChanged(`occupancy_manual_resume_delay`,e.detail.value)}
            ></rs-number-field>`:b}
    `}_onOccupancyModeToggle(e,t){e===`eco`?(this._fireSensorChanged(`occupancy_eco_enabled`,t),t&&this.occupancyManualEnabled&&this._fireSensorChanged(`occupancy_manual_enabled`,!1)):(this._fireSensorChanged(`occupancy_manual_enabled`,t),t&&this.occupancyEcoEnabled&&this._fireSensorChanged(`occupancy_eco_enabled`,!1))}_add(e,t){if(this._pickerFor=null,this._focusKind=e,e===`temp`){this._addTemp(t);return}let n=[...this._assigned(e),t];this._commitGroupRanked(e,n)}_addTemp(e){this.temperatureSensor?this._commitBackups([...this.backupTemperatureSensors,e]):this._onSensorSelected(e,`temp`)}_moveTemp(e,t){let n=this._tempRanked(),r=e+t;r<0||r>=n.length||([n[e],n[r]]=[n[r],n[e]],this._commitRanked(n))}_removeTemp(e){let t=this._tempRanked();t.splice(e,1),this._commitRanked(t)}_commitRanked(e){this._onSensorSelected(e[0]??``,`temp`),this._commitBackups(e.slice(1))}_commitAux(e){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`ancillary_sources`,value:e},bubbles:!0,composed:!0}))}_updateAux(e,t){this._commitAux(this.ancillarySources.map(n=>n.entity_id===e?{...n,...t}:n))}_onSensorSelected(e,t){let n=ca[t];this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:n,value:e},bubbles:!0,composed:!0}))}_renderCo2Settings(e){return this.co2Sensor?v`<rs-number-field
      .label=${D(`sensors.air_threshold`,e)}
      .info=${D(`sensors.co2_threshold_info`,e)}
      suffix="ppm"
      .min=${800}
      .max=${Ct}
      .step=${50}
      .value=${this.co2Threshold}
      @value-changed=${e=>this._fireSensorChanged(`co2_threshold`,e.detail.value)}
    ></rs-number-field>`:b}_renderVocSettings(e){if(!this.vocSensor)return b;let t=this.hass.states[this.vocSensor]?.attributes?.unit_of_measurement??``;return v`<rs-number-field
      .label=${D(`sensors.air_threshold`,e)}
      .info=${D(`sensors.voc_threshold_info`,e)}
      .hint=${this.vocThreshold==null?D(`sensors.voc_not_judged`,e):``}
      .suffix=${t}
      allow-empty
      .min=${.1}
      .max=${1e6}
      .step=${.1}
      .value=${this.vocThreshold}
      @value-changed=${e=>this._fireSensorChanged(`voc_threshold`,e.detail.value)}
    ></rs-number-field>`}_renderTempTail(e){let t=this.live?.temp_source;return v`<div class="temp-backup">
      ${this._renderSourceTable(e)} ${this._renderGroupTail(`temp`,e)}
      ${t&&t!==`primary`&&t!==`managed`?v`<p class="note">
              ${D(`sensors.source_active`,e,{source:this._sourceLabel(t,this.live?.temp_source_entity??``,e)})}
            </p>`:b}
    </div>`}_renderSourceTable(e){let t=this.live?.temp_source_details??[];return t.length<2?b:v`<div class="src-table">
      <div class="backup-heading">${D(`sensors.src_table_title`,e)}</div>
      ${t.map(t=>{let n=String(this._tempRanked().indexOf(t.entity)+1),r=t.manual+(t.learned||t.learned_raw||0);return v`<div class="src-row${t.active?` src-active`:``}">
          <span class="backup-order">${n}</span>
          <span class="backup-name"
            >${this._entityName(t.entity)}${t.unit?` · ${D(t.corrected?`sensors.device_sensor`:`sensors.device_sensor_unlearned`,e)}`:``}${t.suspended?` · ${D(`sensors.suspended`,e)}`:``}</span
          >
          <span class="src-val">${an(t.value,this.hass)}</span>
          <span class="src-off"
            >(${r>0?`+`:``}${N(r,this.hass).toFixed(1)})</span
          >
          <span class="src-age"
            >${t.age_min==null?``:D(`sensors.src_age`,e,{age:String(Math.max(0,Math.round(t.age_min)))})}</span
          >
        </div>`})}
    </div>`}_sourceLabel(e,t,n){return e===`backup`?`${D(`sensors.source_backup`,n)}: ${this._entityName(t)}`:D(e===`cache`?`sensors.source_cache`:`sensors.source_none`,n)}_commitBackups(e){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`backup_temperature_sensors`,value:e},bubbles:!0,composed:!0}))}_setCalibration(e,t){let n={...this.sensorCalibration??{}};t===null||t===0?delete n[e]:n[e]=t,this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibration`,value:n},bubbles:!0,composed:!0})),(t===null||t===0)&&this._hasLearned(e)&&this._resetLearned(e)}_learnedInForce(e){let t=this._sourceDetail(e);return t?(t.learned||t.learned_raw||0)-(t.head||0):0}_hasLearned(e){let t=this._sourceDetail(e);return t?t.learned_n>0||(t.head_n??0)>0||Math.abs(this._learnedInForce(e))>=.05:!1}async _resetLearned(e){let t=this.hass.language;try{await this.hass.callWS({type:`thermalaccountant/offsets/reset`,entity_id:e}),$i(this,D(`sensors.learned_reset_done`,t,{name:this._entityName(e)}),t)}catch{$i(this,D(`sensors.learned_reset_failed`,t),t)}}_fireSensorChanged(e,t){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],U.prototype,`hass`,void 0),I([w({attribute:!1})],U.prototype,`area`,void 0),I([w({type:String})],U.prototype,`temperatureSensor`,void 0),I([w({type:String})],U.prototype,`humiditySensor`,void 0),I([w({attribute:!1})],U.prototype,`backupTemperatureSensors`,void 0),I([w({attribute:!1})],U.prototype,`sensorCalibration`,void 0),I([w({attribute:!1})],U.prototype,`sensorCalibrateFrom`,void 0),I([w({type:Boolean})],U.prototype,`sensorAutoCalibrate`,void 0),I([w({attribute:!1})],U.prototype,`sensorFrozenCheck`,void 0),I([w({attribute:!1})],U.prototype,`backupHumiditySensors`,void 0),I([w({attribute:!1})],U.prototype,`backupCo2Sensors`,void 0),I([w({attribute:!1})],U.prototype,`backupVocSensors`,void 0),I([w({attribute:!1})],U.prototype,`backupVentilationSensors`,void 0),I([w({attribute:!1})],U.prototype,`sensorGroups`,void 0),I([w({type:Boolean})],U.prototype,`sensorFrozenCheckEnabled`,void 0),I([w({type:Boolean})],U.prototype,`sensorAutoCalibrateEnabled`,void 0),I([w({attribute:!1})],U.prototype,`occupancySensors`,void 0),I([w({type:Boolean})],U.prototype,`occupancyEcoEnabled`,void 0),I([w({type:Number})],U.prototype,`occupancyEcoDelay`,void 0),I([w({type:Boolean})],U.prototype,`occupancyManualEnabled`,void 0),I([w({type:Number})],U.prototype,`occupancyManualResumeDelay`,void 0),I([w({attribute:!1})],U.prototype,`windowSensors`,void 0),I([w({type:Number})],U.prototype,`windowOpenDelay`,void 0),I([w({type:Number})],U.prototype,`windowCloseDelay`,void 0),I([w({attribute:!1})],U.prototype,`ancillarySources`,void 0),I([w({type:String})],U.prototype,`co2Sensor`,void 0),I([w({type:Number})],U.prototype,`co2Threshold`,void 0),I([w({type:String})],U.prototype,`vocSensor`,void 0),I([w({attribute:!1})],U.prototype,`vocThreshold`,void 0),I([w({type:String})],U.prototype,`ventilationEntity`,void 0),I([w({attribute:!1})],U.prototype,`live`,void 0),I([w({type:String})],U.prototype,`heatingSystemType`,void 0),I([w({type:Boolean})],U.prototype,`editing`,void 0),I([w({type:Boolean})],U.prototype,`outdoor`,void 0),I([w()],U.prototype,`language`,void 0),I([T()],U.prototype,`_pickerFor`,void 0),I([T()],U.prototype,`_calFromOpen`,void 0),U=I([C(`rs-sensor-section`)],U),S(),E(),L();var ua=`auto`,da=`perm`,fa=15e3,pa=class extends x{constructor(...e){super(...e),this.climateMode=`auto`,this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.language=`en`,this.disabled=!1,this.deviceOverrideHold=null,this._overridePending=null,this._overrideCustomHeat=21,this._overrideCustomCool=24,this._overrideError=``,this._holdSel=null,this._optimisticOverride=null,this._optimisticClear=!1,this._optimisticSince=0,this._lastFired=``}static{this.styles=[F,li,l`
      :host {
        display: block;
      }

      .qlabel {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        margin: var(--rs-space-4) 0 6px;
      }

      .qlabel:first-child {
        margin-top: 0;
      }

      .custom {
        margin-top: var(--rs-space-1);
      }

      .note {
        margin-top: var(--rs-space-2);
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .error {
        color: var(--rs-err-text);
        font-size: var(--rs-font-sm);
        margin-top: var(--rs-space-2);
      }

      .actions {
        margin-top: var(--rs-space-3);
      }

      .apply {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-height: var(--rs-touch);
        background: var(--primary-color);
        color: var(--text-primary-color, #fff);
        border: none;
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2) var(--rs-space-5);
        font-size: var(--rs-font-md);
        cursor: pointer;
      }

      .apply:disabled {
        opacity: 0.5;
        cursor: default;
      }
    `]}updated(e){if(e.has(`deviceOverrideHold`)&&this._holdSel!==null&&fn(this.deviceOverrideHold)===this._holdSel&&(this._holdSel=null),e.has(`config`)&&this.config?.live){let e=this.config.live,t=Date.now()-this._optimisticSince>fa;this._optimisticOverride&&(e.override_active&&e.override_type===this._optimisticOverride.type||t)&&(this._optimisticOverride=null),this._optimisticClear&&(!e.override_active||t)&&(this._optimisticClear=!1)}let t=this.getEffectiveOverride(),n=JSON.stringify(t);n!==this._lastFired&&(this._lastFired=n,this.dispatchEvent(new CustomEvent(`override-state`,{detail:t,bubbles:!0,composed:!0})))}getEffectiveOverride(){return this._optimisticClear?mn:this._optimisticOverride?{active:!0,...this._optimisticOverride}:hn(this.config?.live)}render(){let e=this.language,t=this.getEffectiveOverride(),n=this._overridePending??(t.active&&t.type?t.type:`schedule`),r=(this.config?.schedules??[]).some(e=>!!e.entity_id),i=this.disabled&&!this._overridePending,a=e=>i&&(e!==`schedule`||!t.active),o=[{value:`schedule`,label:D(r?`card.quick.schedule`:`card.quick.normal`,e),icon:r?`mdi:calendar-clock`:`mdi:home-thermometer-outline`},{value:`boost`,label:D(`override.comfort`,e),icon:`mdi:sofa`},{value:`eco`,label:D(`override.eco`,e),icon:`mdi:leaf`},{value:`custom`,label:D(`override.custom`,e),icon:`mdi:thermometer`}].map(e=>({...e,disabled:a(e.value)}));return v`
      <div class="qlabel">${D(`detail.override.label`,e)}</div>
      <rs-segmented
        reselect
        .label=${D(`detail.override.label`,e)}
        .options=${o}
        .value=${n}
        @value-changed=${this._onChoice}
      ></rs-segmented>
      ${i?v`<div class="note">${D(`detail.override.control_off`,e)}</div>`:b}
      ${this._overridePending===`custom`?this._renderCustomInputs():b}
      ${this._renderHold()}
      ${this._overridePending?v`<div class="actions">
              <button
                class="apply"
                ?disabled=${this.disabled}
                @click=${this._onConfirm}
              >
                ${D(`detail.override.apply`,e)}
              </button>
            </div>`:b}
      <div class="error" role="alert">${this._overrideError}</div>
    `}_renderHold(){let e=this.language,t=this._nextChange(),n=this._holdChoice(),r=[];t!=null&&r.push({value:ua,label:D(`detail.override.until_change`,e,{time:Wt(t)})});for(let t of dn)r.push({value:String(t),label:Mt(t,e)});return r.push({value:da,label:D(`hero.permanent`,e)}),v`
      <div class="qlabel">${D(`detail.override.duration`,e)}</div>
      <rs-segmented
        size="sm"
        wrap
        .label=${D(`detail.override.duration`,e)}
        .options=${r}
        .value=${String(n)}
        @value-changed=${this._onHoldPick}
      ></rs-segmented>
    `}_holdChoice(){return this._holdSel??fn(this.deviceOverrideHold)}_renderCustomInputs(){let e=(e,t)=>di({hass:this.hass,side:t?`heat`:`cool`,label:D(e,this.language),celsius:t?this._overrideCustomHeat:this._overrideCustomCool,onChange:e=>{t?this._overrideCustomHeat=e:this._overrideCustomCool=e}});return this.climateMode===`heat_only`?v`<div class="custom">${e(`override.target`,!0)}</div>`:this.climateMode===`cool_only`?v`<div class="custom">${e(`override.target`,!1)}</div>`:v`<div class="custom">
      ${e(`override.heat_to`,!0)} ${e(`override.cool_above`,!1)}
    </div>`}_nextChange(){let e=Xt(this.config,this.hass?.states);return e!=null&&e>Dt()/1e3?e:null}_onChoice(e){e.stopPropagation();let t=e.detail.value;if(this._overrideError=``,t!==`schedule`&&t===this._overridePending)this._overridePending=null;else if(t===`schedule`)this._overridePending=null,this.getEffectiveOverride().active&&this._onClearOverride();else if(this._overridePending=t,t===`custom`){let e=this.getEffectiveOverride();this._overrideCustomHeat=e.type===`custom`&&e.heat!=null?e.heat:this.comfortHeat,this._overrideCustomCool=e.type===`custom`&&e.cool!=null?e.cool:this.comfortCool}}_onHoldPick(e){e.stopPropagation();let t=e.detail.value,n=t===ua||t===da?t:Number(t);n!==this._holdChoice()&&(this._holdSel=n,this._overrideError=``,this.dispatchEvent(new CustomEvent(`hold-changed`,{detail:{value:pn(n)},bubbles:!0,composed:!0})))}_onConfirm(){if(!this._overridePending)return;let e=this._holdChoice();e===ua?this._onOverrideActivate(4,!0):e===da?this._onOverrideActivate(0):this._onOverrideActivate(e)}async _onOverrideActivate(e,t=!1){if(!this._overridePending||!this.config)return;let n=this._overridePending,r={heat:this._overrideCustomHeat,cool:this._overrideCustomCool},{heat:i,cool:a}=gn(n,this.climateMode,{comfortHeat:this.comfortHeat,comfortCool:this.comfortCool,ecoHeat:this.ecoHeat,ecoCool:this.ecoCool},r);if(_n(i,a)){this._overrideError=D(`override.invalid_band`,this.language);return}let o=Dt()/1e3,s=(t?this._nextChange():null)??(e>0?o+e*3600:null),c=this._optimisticOverride;this._optimisticOverride={type:n,heat:i,cool:a,until:s},this._optimisticSince=Date.now(),this._optimisticClear=!1,this._overridePending=null,this._overrideError=``;let l=vn(this.config.area_id,n,e,this.climateMode,r,t);try{await this.hass.callWS(l),this._fireRoomUpdated()}catch(e){this._optimisticOverride=c,this._overrideError=B(e,D(`override.error_set`,this.language),this.language),console.error(`Override set failed:`,e)}}async _onClearOverride(){if(this.config){this._optimisticClear=!0,this._optimisticSince=Date.now(),this._optimisticOverride=null,this._overrideError=``;try{await this.hass.callWS({type:`thermalaccountant/override/clear`,area_id:this.config.area_id}),this._fireRoomUpdated()}catch(e){this._optimisticClear=!1,this._overrideError=B(e,D(`override.error_clear`,this.language),this.language),console.error(`Override clear failed:`,e)}}}_fireRoomUpdated(){this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}};I([w({attribute:!1})],pa.prototype,`hass`,void 0),I([w({attribute:!1})],pa.prototype,`config`,void 0),I([w()],pa.prototype,`climateMode`,void 0),I([w({type:Number})],pa.prototype,`comfortHeat`,void 0),I([w({type:Number})],pa.prototype,`comfortCool`,void 0),I([w({type:Number})],pa.prototype,`ecoHeat`,void 0),I([w({type:Number})],pa.prototype,`ecoCool`,void 0),I([w()],pa.prototype,`language`,void 0),I([w({type:Boolean})],pa.prototype,`disabled`,void 0),I([w({type:Number})],pa.prototype,`deviceOverrideHold`,void 0),I([T()],pa.prototype,`_overridePending`,void 0),I([T()],pa.prototype,`_overrideCustomHeat`,void 0),I([T()],pa.prototype,`_overrideCustomCool`,void 0),I([T()],pa.prototype,`_overrideError`,void 0),I([T()],pa.prototype,`_holdSel`,void 0),I([T()],pa.prototype,`_optimisticOverride`,void 0),I([T()],pa.prototype,`_optimisticClear`,void 0),pa=I([C(`rs-override-section`)],pa),S(),E(),L();var ma=`/thermalaccountant/settings/presence`,ha=class extends x{constructor(...e){super(...e),this.presenceEnabled=!1,this.presencePersons=[],this.selectedPresencePersons=[],this.ignorePresence=!1,this.editing=!1,this.awayAction=`eco`,this.language=`en`,this._focusPersons=!1}static{this.styles=[F,Li,l`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .group-sub {
        margin: var(--rs-space-4) 0 0;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }
    `]}_isMissing(e){return!this.hass.states[e]}_name(e){return String(this.hass.states[e]?.attributes?.friendly_name??e.split(`.`).slice(1).join(`.`))}_state(e){let t=this.language,n=this.hass.states[e]?.state;if(n===void 0||n===`unavailable`||n===`unknown`)return{text:D(`detail.devices.unavailable`,t),home:!1};let r=e.startsWith(`person.`)||e.startsWith(`device_tracker.`)?n===`home`:n===`on`;return{text:D(r?`presence.state_home`:`presence.state_away`,t),home:r}}_inactiveReason(){return this.presenceEnabled?this.presencePersons.length===0?D(`presence.room_no_persons`,this.language):``:D(`presence.room_disabled`,this.language)}updated(){if(!this._focusPersons||!this.editing)return;this._focusPersons=!1;let e=this.renderRoot.querySelector(`.persons rs-icon-button, .persons rs-list-row[clickable]`);e?.updateComplete?.then(()=>e.focus())}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderEditMode(){let e=this.language,t=this._inactiveReason();return v`
      ${t?v`<div class="group">
              <p class="note warn">
                <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
                <span>${t}</span>
              </p>
              ${this._renderSettingsLink()}
            </div>`:b}
      <div class="group">
        <rs-list-row
          switch
          wrap
          icon="mdi:home-off-outline"
          .heading=${D(`presence.ignore_toggle`,e)}
          .secondary=${D(`presence.ignore_sub`,e)}
          .checked=${this.ignorePresence}
          @toggle-changed=${this._onIgnoreToggle}
        >
          <rs-info-icon slot="end" .text=${D(`presence.ignore_info`,e)}></rs-info-icon>
        </rs-list-row>
      </div>
      ${this.ignorePresence?b:this._renderPersons()}
    `}_renderSettingsLink(){return v`<rs-list-row
      href=${ma}
      chevron
      icon="mdi:cog-outline"
      .heading=${D(`presence.open_settings`,this.language)}
      @click=${this._onSettingsClick}
    ></rs-list-row>`}_renderPersons(){let e=this.language,t=this.selectedPresencePersons,n=this.presencePersons.filter(e=>!t.includes(e));return v`<div class="group persons">
      <h4 class="group-title">
        ${D(`presence.room_persons`,e)}
        <rs-info-icon .text=${D(`presence.persons_info`,e)}></rs-info-icon>
      </h4>
      <div class="rows">
        ${t.length?t.map(e=>this._renderAssigned(e)):v`<p class="note">${D(this._allCountKey(),e)}</p>`}
        ${n.length?v`<p class="group-sub">
                  ${D(t.length?`presence.others`:`presence.only_some`,e)}
                </p>
                ${n.map(n=>v`<rs-list-row
                      clickable
                      plain-icon
                      icon="mdi:plus"
                      .heading=${this._name(n)}
                      .secondary=${D(t.length?`detail.devices.add_suggestion`:`presence.only_this`,e)}
                      .value=${this._state(n).text}
                      @row-click=${()=>this._setPersons([...t,n])}
                    ></rs-list-row>`)}`:b}
      </div>
    </div>`}_allCountKey(){return this.awayAction===`off`?`presence.room_none_assigned_off`:`presence.room_none_assigned`}_renderAssigned(e){let t=this.language,n=this._name(e),r=this._isMissing(e),i=this._state(e);return v`<rs-list-row
      .icon=${r?`mdi:alert-circle-outline`:`mdi:account`}
      .variant=${r?`warn`:`default`}
      .iconColor=${!r&&i.home?`var(--rs-ok)`:``}
      .heading=${n}
      .secondary=${r?D(`presence.missing_entity_hint`,t):``}
      .value=${r?``:i.text}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${D(`common.remove_named`,t,{name:n})}
        @click=${()=>this._setPersons(this.selectedPresencePersons.filter(t=>t!==e))}
      ></rs-icon-button>
    </rs-list-row>`}_renderViewMode(){let e=this.language,t=this._inactiveReason();if(t||this.ignorePresence||this.selectedPresencePersons.length===0){let n=t?`presence.room_inactive`:this.ignorePresence?`presence.ignore_toggle`:`detail.presence.global`,r=t||D(this.ignorePresence?`presence.tile_ignored`:this._allCountKey(),e);return v`<rs-list-row
        clickable
        chevron
        icon=${t||this.ignorePresence?`mdi:home-off-outline`:`mdi:home-account`}
        .heading=${D(n,e)}
        .secondary=${r}
        @row-click=${this._fireEdit}
      ></rs-list-row>`}return this.selectedPresencePersons.map(t=>{let n=this._isMissing(t),r=this._state(t);return v`<rs-list-row
        clickable
        chevron
        icon=${n?`mdi:alert-circle-outline`:`mdi:account`}
        .variant=${n?`warn`:`default`}
        .iconColor=${!n&&r.home?`var(--rs-ok)`:``}
        .heading=${this._name(t)}
        .secondary=${n?D(`presence.missing_entity_hint`,e):``}
        .value=${n?``:r.text}
        @row-click=${this._fireEdit}
      ></rs-list-row>`})}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_onSettingsClick(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this.dispatchEvent(new CustomEvent(`open-settings`,{detail:{category:`presence`},bubbles:!0,composed:!0})))}_onIgnoreToggle(e){this.dispatchEvent(new CustomEvent(`ignore-presence-changed`,{detail:e.detail,bubbles:!0,composed:!0}))}_setPersons(e){this._focusPersons=!0,this.dispatchEvent(new CustomEvent(`presence-persons-changed`,{detail:e,bubbles:!0,composed:!0}))}};I([w({attribute:!1})],ha.prototype,`hass`,void 0),I([w({type:Boolean})],ha.prototype,`presenceEnabled`,void 0),I([w({attribute:!1})],ha.prototype,`presencePersons`,void 0),I([w({attribute:!1})],ha.prototype,`selectedPresencePersons`,void 0),I([w({type:Boolean})],ha.prototype,`ignorePresence`,void 0),I([w({type:Boolean})],ha.prototype,`editing`,void 0),I([w({type:String})],ha.prototype,`awayAction`,void 0),I([w()],ha.prototype,`language`,void 0),ha=I([C(`rs-presence-section`)],ha),S(),E(),L();var ga=class extends $n{constructor(...e){super(...e),this.schedules=[],this.roomName=``,this._creating=!1,this._kind=`cover`}static{this.styles=[F,$n.sharedStyles,er,l`
      .entries {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
      }

      .entries rs-list-row {
        margin-inline: calc(-1 * var(--rs-form-inline, 16px));
        --rs-list-row-padding: var(--rs-form-inline, 16px);
      }

      .entries rs-list-row.unreachable {
        opacity: 0.6;
      }

      .create-row {
        margin-inline: calc(-1 * var(--rs-form-inline, 16px));
        --rs-list-row-padding: var(--rs-form-inline, 16px);
      }

      rs-segmented {
        display: block;
        padding-inline-start: calc(40px + var(--rs-space-4));
      }

      @container (max-width: 520px) {
        rs-segmented {
          padding-inline-start: 0;
        }
      }
    `]}render(){let e=this.hass.language,t=this.schedules.length,n=new Set(this.schedules.map(e=>e.entity_id));return v`
      ${t>0?v`<div class="entries">
              ${this.schedules.map((e,n)=>this._renderEntry(e,n,t))}
            </div>`:b}
      ${Jr(this.hass)?this._renderCreate():b}
      ${this._renderAddRow(D(`covers.add_schedule`,e),this._getAvailableEntities(n),e=>this._addSchedule(e))}
      ${this._renderSelectorSection(t,D(`covers.schedule_selector`,e),D(`covers.schedule_selector_hint`,e),D(`covers.schedule_selector_warning`,e),e=>this._emitSelectorChanged(e))}
    `}_renderEntry(e,t,n){let r=this.hass.language,i=this._getScheduleState(t,n),a=this._getFriendlyName(e.entity_id),o=e.mode??`force`,s=o===`force`?this._getBlockPosition(e.entity_id):null,c=[n>=2?`#${t+1}`:``,this._statusText(i,r),s===null?``:A(s),this._usage(e.entity_id)].filter(Boolean).join(` · `);return v`<div>
      <rs-list-row
        class=${i}
        clickable
        chevron
        icon="mdi:calendar-clock"
        icon-label=${D(`detail.more_info`,r)}
        .heading=${a}
        .secondary=${c}
        .status=${i===`active`?`on`:`off`}
        @icon-click=${()=>this._openEntityInfo(e.entity_id)}
        @row-click=${()=>this._openEditor(e.entity_id)}
      >
        <span slot="end"
          >${this._renderScheduleControls(t,n,(e,t)=>this._moveSchedule(e,t),e=>this._removeSchedule(e),a)}</span
        >
      </rs-list-row>
      <rs-segmented
        wrap
        size="sm"
        .label=${a}
        .options=${[{value:`force`,label:D(`covers.schedule_mode_force`,r)},{value:`gate`,label:D(`covers.schedule_mode_gate`,r)}]}
        .value=${o}
        @value-changed=${e=>this._updateMode(t,e.detail.value)}
      ></rs-segmented>
    </div>`}_getBlockPosition(e){let t=this.hass?.states?.[e];if(!t||t.state!==`on`)return null;let n=t.attributes?.position;return n!=null&&Number.isFinite(Number(n))?Number(n):null}_statusText(e,t){return D(e===`active`?`covers.schedule_state_active`:e===`unreachable`?`covers.schedule_state_unreachable`:`covers.schedule_state_inactive`,t)}_renderCreate(){let e=this.hass.language;return this._creating?v`<rs-schedule-create
      .hass=${this.hass}
      kind="cover"
      .defaultName=${D(`covers.schedule_default_name`,e,{room:this.roomName})}
      @create-cancelled=${()=>this._creating=!1}
      @schedule-created=${e=>{this._creating=!1,this._addSchedule(e.detail.entityId),this._openEditor(e.detail.entityId)}}
    ></rs-schedule-create>`:v`<rs-list-row
        class="create-row"
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`schedule_editor.create`,e)}
        @row-click=${()=>this._creating=!0}
      ></rs-list-row>`}_openEditor(e){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e,kind:`cover`},bubbles:!0,composed:!0}))}_addSchedule(e){this._emitSchedules([...this.schedules,{entity_id:e,mode:`force`}])}_removeSchedule(e){this._emitSchedules(this.schedules.filter((t,n)=>n!==e))}_moveSchedule(e,t){let n=e+t;if(n<0||n>=this.schedules.length)return;let r=[...this.schedules];[r[e],r[n]]=[r[n],r[e]],this._emitSchedules(r)}_updateMode(e,t){let n=this.schedules.map((n,r)=>r===e?{...n,mode:t}:n);this._emitSchedules(n)}_emitSchedules(e){this.dispatchEvent(new CustomEvent(`cover-schedules-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_emitSelectorChanged(e){this.dispatchEvent(new CustomEvent(`cover-schedule-selector-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],ga.prototype,`schedules`,void 0),I([w({type:String})],ga.prototype,`roomName`,void 0),I([T()],ga.prototype,`_creating`,void 0),ga=I([C(`rs-cover-schedule`)],ga),S(),E(),L();var _a,va=`any`,W=class extends x{static{_a=this}constructor(...e){super(...e),this.selectedCovers=new Set,this.editing=!1,this.rooms={},this.autoEnabled=!1,this.deployThreshold=1.5,this.minPosition=0,this.overrideMinutes=60,this.autoPaused=!1,this.overrideUntil=null,this.coverSchedules=[],this.coverScheduleSelectorEntity=``,this.activeCoverScheduleIndex=-1,this.nightClose=!1,this.nightPosition=0,this.snapDeploy=!1,this.forcedReason=``,this.coverReason=``,this.windowHold=!1,this.hasWindowSensors=!1,this.coverOrientations={},this.nightCloseElevation=0,this.nightCloseOffsetMinutes=0,this.outdoorMinTemp=10,this.coverMinPositions={},this._pickerOpen=!1,this._entityFilter=e=>{let t=e.entity_id;return!t.startsWith(`cover.thermalaccountant_`)&&t.startsWith(`cover.`)&&!this.selectedCovers.has(t)}}static{this.styles=[F,er,Li,l`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
        container-type: inline-size;
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .cover + .cover {
        margin-top: var(--rs-space-2);
      }

      /* the cover's own settings line up under its name */
      .cover .pair {
        padding-inline-start: calc(40px + var(--rs-space-4));
        margin-bottom: var(--rs-space-2);
      }

      .pair {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }

      @container (max-width: 520px) {
        .pair {
          grid-template-columns: 1fr;
        }

        .cover .pair {
          padding-inline-start: 0;
        }
      }

      .picker {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .picker ha-entity-picker {
        flex: 1;
        min-width: 0;
      }

      .group-title ha-icon {
        --mdc-icon-size: 18px;
        margin-inline-end: var(--rs-space-1);
      }
    `]}render(){let e=this.hass.language;return this.editing?this._renderEdit(e):this._renderView(e)}_renderView(e){let t=[...this.selectedCovers];if(t.length===0)return v`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`detail.covers.add`,e)}
        .secondary=${D(`covers.no_covers`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>`;let n=``;if(this.coverReason===`window_hold`)n=D(`covers.window_hold_active`,e);else if(this.forcedReason===`schedule_active`)n=D(`covers.schedule_active`,e);else if(this.forcedReason===`night_close`)n=D(`covers.night_close_active`,e);else if(this.autoEnabled&&!this.autoPaused){let r=t.map(e=>this.hass.states[e]?.attributes?.current_position).filter(e=>typeof e==`number`);r.length&&(n=D(r.some(e=>e<100)?`covers.shading_active`:`covers.no_shading`,e))}return v`
      ${t.map(t=>{let n=this.hass.states[t],r=n?.attributes?.friendly_name??t,i=n?.attributes?.current_position,a=this.coverOrientations[t],o=a===void 0?void 0:_a._DIRECTIONS.find(e=>e.deg===a),s=this.coverMinPositions[t],c=[o?D(o.longLabel,e):``,s!==void 0&&s>0?`${D(`covers.per_cover_min_short`,e)} ${A(s)}`:``].filter(Boolean);return v`<rs-list-row
          clickable
          chevron
          icon="mdi:blinds-horizontal"
          icon-label=${D(`detail.more_info`,e)}
          .heading=${r}
          .secondary=${c.join(` · `)}
          .value=${i===void 0?``:A(i)}
          @row-click=${this._fireEdit}
          @icon-click=${()=>qn(this,t)}
        ></rs-list-row>`})}
      ${this.autoPaused?v`<rs-list-row
              variant="warn"
              icon="mdi:hand-back-right"
              .heading=${this.overrideUntil?`${D(`covers.auto_paused_until`,e)} ${Wt(this.overrideUntil)}`:D(`covers.auto_paused`,e)}
            >
              <ha-button slot="end" @click=${this._onResumeAuto}
                >${D(`covers.resume_auto`,e)}</ha-button
              >
            </rs-list-row>`:b}
      <rs-list-row
        clickable
        chevron
        icon=${this.autoEnabled?`mdi:sun-angle-outline`:`mdi:sun-off-outline`}
        .heading=${D(`covers.auto_control`,e)}
        .secondary=${n}
        .value=${D(this.autoEnabled?`detail.on`:`detail.off`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>
    `}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_name(e){return this.hass.states[e]?.attributes?.friendly_name||e}_position(e){let t=this.hass.states[e]?.attributes?.current_position;return t===void 0?``:A(t)}_renderCover(e,t){let n=this.hass.language,r=this._name(e),i=this.coverOrientations[e];return v`<div class="cover">
      <rs-list-row
        single-line
        icon="mdi:blinds-horizontal"
        icon-label=${D(`detail.more_info`,n)}
        .heading=${r}
        .secondary=${[e,t?``:D(`devices.other_area`,n)].filter(Boolean).join(` · `)}
        .value=${this._position(e)}
        @icon-click=${()=>qn(this,e)}
      >
        <rs-icon-button
          slot="end"
          size="sm"
          icon="mdi:close"
          .label=${D(`common.remove_named`,n,{name:r})}
          @click=${()=>this._onToggle(e,!1)}
        ></rs-icon-button>
      </rs-list-row>
      <div class="pair">
        <rs-field .info=${D(`covers.orientation_hint`,n)}>
          <ha-select
            .label=${D(`covers.orientation_group_title`,n)}
            .value=${i===void 0?va:String(i)}
            .options=${[{value:va,label:D(`covers.orientation_none`,n)},..._a._DIRECTIONS.map(e=>({value:String(e.deg),label:D(e.longLabel,n)}))]}
            fixedMenuPosition
            @selected=${t=>{let n=R(t),r=n===va||n===``?void 0:Number(n);r!==i&&this._setOrientation(e,r)}}
            @closed=${e=>e.stopPropagation()}
          >
            <ha-list-item value=${va}
              >${D(`covers.orientation_none`,n)}</ha-list-item
            >
            ${_a._DIRECTIONS.map(e=>v`<ha-list-item value=${String(e.deg)}
                  >${D(e.longLabel,n)}</ha-list-item
                >`)}
          </ha-select>
        </rs-field>
        <rs-number-field
          .label=${D(`covers.per_cover_min_position`,n)}
          .info=${D(`covers.per_cover_min_position_hint`,n)}
          .value=${this.coverMinPositions[e]??0}
          .min=${0}
          .max=${99}
          suffix="%"
          @value-changed=${t=>this._setMinPosition(e,t.detail.value)}
        ></rs-number-field>
      </div>
    </div>`}_renderPicker(){let e=this.hass.language,t=D(this.selectedCovers.size?`sensors.choose_other`:`sensors.choose`,e);return this._pickerOpen?v`<div class="picker">
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${[`cover`]}
        .entityFilter=${this._entityFilter}
        .value=${``}
        .label=${t}
        @value-changed=${this._onEntityPicked}
      ></ha-entity-picker>
      <rs-icon-button
        size="sm"
        icon="mdi:close"
        .label=${D(`common.close`,e)}
        @click=${()=>{this._pickerOpen=!1}}
      ></rs-icon-button>
    </div>`:v`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:magnify"
        .heading=${t}
        @row-click=${()=>{this._pickerOpen=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(`ha-entity-picker`);typeof e?.open==`function`?e.open():e?.focus()})}}
      ></rs-list-row>`}_switchRow(e,t,n,r){let i=this.hass.language;return v`<rs-list-row
      switch
      wrap
      .heading=${D(t,i)}
      .checked=${r}
      @toggle-changed=${t=>this._emit(e,t.detail)}
    >
      <rs-info-icon slot="end" .text=${D(n,i)}></rs-info-icon>
    </rs-list-row>`}_renderEdit(e){let t=It(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>e.startsWith(`cover.`)&&!e.startsWith(`cover.thermalaccountant_`)),n=[...this.selectedCovers],r=t.filter(e=>!this.selectedCovers.has(e));return v`
      <section class="group">
        <div class="rows">
          ${n.map(e=>this._renderCover(e,t.includes(e)))}
          ${n.length?b:v`<p class="note">${D(`covers.no_covers`,e)}</p>`}
          ${r.map(t=>v`<rs-list-row
                clickable
                plain-icon
                icon="mdi:plus"
                .heading=${this._name(t)}
                .secondary=${D(`detail.devices.add_suggestion`,e)}
                .value=${this._position(t)}
                @row-click=${()=>this._onToggle(t,!0)}
              ></rs-list-row>`)}
          ${this._renderPicker()}
        </div>
      </section>
      ${n.length?this._renderAutomation(e):b}
    `}_renderAutomation(e){return v`
      <section class="group">
        ${this._switchRow(`covers_auto_enabled`,`covers.auto_control`,`covers.auto_control_hint`,this.autoEnabled)}
        ${this.autoEnabled&&(this.hasWindowSensors||this.windowHold)?this._switchRow(`covers_window_hold`,`covers.window_hold`,`covers.window_hold_hint`,this.windowHold):b}
      </section>
      ${this.autoEnabled?v`${this._renderScheduleGroup(e)} ${this._renderSolarGroup(e)}`:b}
    `}_renderScheduleGroup(e){return v`<section class="group">
      <h4 class="group-title">
        <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
        ${D(`covers.schedule_group_title`,e)}
        <rs-info-icon .text=${D(`covers.schedule_section_hint`,e)}></rs-info-icon>
      </h4>
      <rs-cover-schedule
        .hass=${this.hass}
        .roomName=${this.area.name}
        .rooms=${this.rooms}
        .roomId=${this.area.area_id}
        .schedules=${this.coverSchedules}
        .selectorEntity=${this.coverScheduleSelectorEntity}
        .activeIndex=${this.activeCoverScheduleIndex}
        .editing=${!0}
        @cover-schedules-changed=${e=>this._emit(`cover_schedules`,e.detail.value)}
        @cover-schedule-selector-changed=${e=>this._emit(`cover_schedule_selector_entity`,e.detail.value)}
      ></rs-cover-schedule>
      ${this._switchRow(`covers_night_close`,`covers.night_close`,`covers.night_close_hint`,this.nightClose)}
      ${this.nightClose?v`<rs-number-field
                .label=${D(`covers.night_position`,e)}
                .info=${D(`covers.night_position_hint`,e)}
                .value=${this.nightPosition}
                .min=${0}
                .max=${100}
                suffix="%"
                @value-changed=${e=>this._emit(`covers_night_position`,e.detail.value)}
              ></rs-number-field>
              <div class="pair">
                <rs-number-field
                  .label=${D(`covers.night_close_elevation`,e)}
                  .info=${D(`covers.night_close_elevation_hint`,e)}
                  .value=${this.nightCloseElevation}
                  .min=${-18}
                  .max=${10}
                  suffix="°"
                  @value-changed=${e=>this._emit(`covers_night_close_elevation`,e.detail.value)}
                ></rs-number-field>
                <rs-number-field
                  .label=${D(`covers.night_close_offset`,e)}
                  .info=${D(`covers.night_close_offset_hint`,e)}
                  .value=${this.nightCloseOffsetMinutes}
                  .min=${-120}
                  .max=${120}
                  suffix="min"
                  @value-changed=${e=>this._emit(`covers_night_close_offset_minutes`,e.detail.value)}
                ></rs-number-field>
              </div>`:b}
    </section>`}_renderSolarGroup(e){return v`<section class="group">
      <h4 class="group-title">
        <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>
        ${D(`covers.solar_group_title`,e)}
        <rs-info-icon .text=${D(`covers.info.solar_body`,e)}></rs-info-icon>
      </h4>
      <div class="pair">
        <rs-number-field
          .hass=${this.hass}
          kind="temperature-delta"
          .label=${D(`covers.deploy_threshold`,e)}
          .info=${D(`covers.deploy_threshold_hint`,e)}
          .value=${this.deployThreshold}
          .min=${.5}
          .max=${5}
          .step=${.1}
          @value-changed=${e=>this._emit(`covers_deploy_threshold`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${D(`covers.min_position`,e)}
          .info=${D(`covers.min_position_hint`,e)}
          .value=${this.minPosition}
          .min=${0}
          .max=${80}
          suffix="%"
          @value-changed=${e=>this._emit(`covers_min_position`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${D(`covers.override_minutes`,e)}
          .info=${D(`covers.override_minutes_hint`,e)}
          .value=${this.overrideMinutes}
          .min=${0}
          .max=${480}
          suffix="min"
          @value-changed=${e=>this._emit(`covers_override_minutes`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .hass=${this.hass}
          kind="temperature"
          .label=${D(`covers.outdoor_min_temp`,e)}
          .info=${D(`covers.outdoor_min_temp_hint`,e)}
          .value=${this.outdoorMinTemp??10}
          .min=${0}
          .max=${35}
          .step=${1}
          @value-changed=${e=>this._emit(`covers_outdoor_min_temp`,e.detail.value)}
        ></rs-number-field>
      </div>
      ${this._switchRow(`covers_snap_deploy`,`covers.snap_deploy`,`covers.snap_deploy_hint`,this.snapDeploy)}
    </section>`}static{this._DIRECTIONS=[{shortLabel:`covers.orientation_N`,longLabel:`covers.orientation_N_full`,deg:0},{shortLabel:`covers.orientation_NE`,longLabel:`covers.orientation_NE_full`,deg:45},{shortLabel:`covers.orientation_E`,longLabel:`covers.orientation_E_full`,deg:90},{shortLabel:`covers.orientation_SE`,longLabel:`covers.orientation_SE_full`,deg:135},{shortLabel:`covers.orientation_S`,longLabel:`covers.orientation_S_full`,deg:180},{shortLabel:`covers.orientation_SW`,longLabel:`covers.orientation_SW_full`,deg:225},{shortLabel:`covers.orientation_W`,longLabel:`covers.orientation_W_full`,deg:270},{shortLabel:`covers.orientation_NW`,longLabel:`covers.orientation_NW_full`,deg:315}]}_setMinPosition(e,t){let n={...this.coverMinPositions};n[e]=t,this._emit(`cover_min_positions`,n)}_setOrientation(e,t){let n={...this.coverOrientations};t===void 0?delete n[e]:n[e]=t,this._emit(`cover_orientations`,n)}_onEntityPicked(e){e.stopPropagation();let t=e.detail.value;t&&(e.target.value=``,this._pickerOpen=!1,this._onToggle(t,!0))}_onToggle(e,t){this.dispatchEvent(new CustomEvent(`covers-toggle`,{detail:{entityId:e,checked:t},bubbles:!0,composed:!0}))}_onResumeAuto(){this.dispatchEvent(new CustomEvent(`cover-resume-auto`,{bubbles:!0,composed:!0}))}_emit(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}};I([w({attribute:!1})],W.prototype,`hass`,void 0),I([w({attribute:!1})],W.prototype,`area`,void 0),I([w({attribute:!1})],W.prototype,`selectedCovers`,void 0),I([w({type:Boolean})],W.prototype,`editing`,void 0),I([w({attribute:!1})],W.prototype,`rooms`,void 0),I([w({type:Boolean})],W.prototype,`autoEnabled`,void 0),I([w({type:Number})],W.prototype,`deployThreshold`,void 0),I([w({type:Number})],W.prototype,`minPosition`,void 0),I([w({type:Number})],W.prototype,`overrideMinutes`,void 0),I([w({type:Boolean})],W.prototype,`autoPaused`,void 0),I([w({type:Number})],W.prototype,`overrideUntil`,void 0),I([w({attribute:!1})],W.prototype,`coverSchedules`,void 0),I([w({type:String})],W.prototype,`coverScheduleSelectorEntity`,void 0),I([w({type:Number})],W.prototype,`activeCoverScheduleIndex`,void 0),I([w({type:Boolean})],W.prototype,`nightClose`,void 0),I([w({type:Number})],W.prototype,`nightPosition`,void 0),I([w({type:Boolean})],W.prototype,`snapDeploy`,void 0),I([w({type:String})],W.prototype,`forcedReason`,void 0),I([w({type:String})],W.prototype,`coverReason`,void 0),I([w({type:Boolean})],W.prototype,`windowHold`,void 0),I([w({type:Boolean})],W.prototype,`hasWindowSensors`,void 0),I([w({attribute:!1})],W.prototype,`coverOrientations`,void 0),I([w({type:Number})],W.prototype,`nightCloseElevation`,void 0),I([w({type:Number})],W.prototype,`nightCloseOffsetMinutes`,void 0),I([w({type:Number})],W.prototype,`outdoorMinTemp`,void 0),I([w({attribute:!1})],W.prototype,`coverMinPositions`,void 0),I([T()],W.prototype,`_pickerOpen`,void 0),W=_a=I([C(`rs-covers-section`)],W),S(),E(),L();var ya=.3,ba=2,xa=class extends x{constructor(...e){super(...e),this.enabled=!1,this.primaryDelta=1.5,this.outdoorThreshold=5,this.acMinOutdoor=-15,this.editing=!1,this.priceAware=!1,this.priceConfigured=!1,this.outdoorTemp=void 0,this.climateMode=`auto`}static{this.styles=[F,Li,l`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
      }
    `]}_abs(e){return`${P(e,this.hass,0,1)}\u00a0${j(this.hass)}`}_delta(e){return`${k(N(e,this.hass),0,1)}\u00a0${j(this.hass)}`}_ruleText(){let e=this.hass.language;if(!this.enabled)return D(this.climateMode===`heat_only`?`heat_source.summary_disabled_heat_only`:`heat_source.summary_disabled`,e);let t=this.outdoorTemp===null?D(`heat_source.rule_gap`,e,{delta:this._delta(this.primaryDelta)}):D(`heat_source.rule_outdoor`,e,{temp:this._abs(this.outdoorThreshold)});return this.priceConfigured&&this.priceAware?`${D(`heat_source.price_aware_summary`,e)} · ${t}`:t}render(){let e=this.hass.language;if(!this.editing)return v`<rs-list-row
        clickable
        chevron
        icon="mdi:swap-horizontal"
        .heading=${D(`heat_source.toggle`,e)}
        .secondary=${this._ruleText()}
        .value=${D(this.enabled?`detail.on`:`detail.off`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>`;let t=this.primaryDelta*ba+ya;return v`
      <div class="group">
        <rs-list-row
          switch
          wrap
          .heading=${D(`heat_source.toggle`,e)}
          .secondary=${this._ruleText()}
          .checked=${this.enabled}
          @toggle-changed=${e=>this._emit(`heat_source_orchestration`,e.detail)}
        >
          <rs-info-icon slot="end" .text=${D(`heat_source.toggle_hint`,e)}></rs-info-icon>
        </rs-list-row>
      </div>
      ${this.enabled?v`<div class="group">
              <h4 class="group-title">${D(`heat_source.group_rules`,e)}</h4>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature"
                .label=${D(`heat_source.outdoor_threshold`,e)}
                .info=${D(`heat_source.outdoor_threshold_hint`,e)}
                .value=${this.outdoorThreshold}
                .min=${-20}
                .max=${25}
                .step=${1}
                @value-changed=${e=>this._emit(`heat_source_outdoor_threshold`,e.detail.value)}
              ></rs-number-field>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature-delta"
                .label=${D(`heat_source.primary_delta`,e)}
                .info=${D(`heat_source.primary_delta_hint`,e)}
                .hint=${D(`heat_source.both_from`,e,{delta:this._delta(t)})}
                .value=${this.primaryDelta}
                .min=${.5}
                .max=${5}
                .step=${.1}
                @value-changed=${e=>this._emit(`heat_source_primary_delta`,e.detail.value)}
              ></rs-number-field>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature"
                .label=${D(`heat_source.ac_min_outdoor`,e)}
                .info=${D(`heat_source.ac_min_outdoor_hint`,e)}
                .value=${this.acMinOutdoor}
                .min=${-30}
                .max=${5}
                .step=${1}
                @value-changed=${e=>this._emit(`heat_source_ac_min_outdoor`,e.detail.value)}
              ></rs-number-field>
              ${this.priceConfigured?v`<rs-list-row
                      switch
                      wrap
                      .heading=${D(`heat_source.price_aware`,e)}
                      .checked=${this.priceAware}
                      @toggle-changed=${e=>this._emit(`heat_source_price_aware`,e.detail)}
                    >
                      <rs-info-icon
                        slot="end"
                        .text=${D(`heat_source.price_aware_hint`,e)}
                      ></rs-info-icon>
                    </rs-list-row>`:b}
            </div>`:b}
    `}_emit(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}};I([w({attribute:!1})],xa.prototype,`hass`,void 0),I([w({type:Boolean})],xa.prototype,`enabled`,void 0),I([w({type:Number})],xa.prototype,`primaryDelta`,void 0),I([w({type:Number})],xa.prototype,`outdoorThreshold`,void 0),I([w({type:Number})],xa.prototype,`acMinOutdoor`,void 0),I([w({type:Boolean})],xa.prototype,`editing`,void 0),I([w({type:Boolean})],xa.prototype,`priceAware`,void 0),I([w({type:Boolean})],xa.prototype,`priceConfigured`,void 0),I([w({attribute:!1})],xa.prototype,`outdoorTemp`,void 0),I([w({type:String})],xa.prototype,`climateMode`,void 0),xa=I([C(`rs-heat-source-section`)],xa),S(),E(),L();function Sa(){return`b${Math.random().toString(36).slice(2,10)}`}var Ca=class extends x{constructor(...e){super(...e),this.areaId=``,this.editing=!1,this.boundaries=[],this._neighbors=[],this._configuredIds=new Set,this._mirrored=[],this._adding=!1,this._draft={id:``,kind:`opening`},this._newSectionName=``,this._creatingSection=!1,this._error=``}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}static{this.styles=[F,Li,l`
      .hint {
        color: var(--rs-text-secondary);
        font-size: var(--rs-font-size-sm);
        margin: var(--rs-space-2) 0;
      }
      select,
      input[type="text"] {
        width: 100%;
        font: inherit;
        color: inherit;
        background: var(--rs-surface-1);
        border: 1px solid var(--rs-border-color);
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2);
        box-sizing: border-box;
      }
      .boundary-block {
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: var(--rs-surface-1);
        padding: var(--rs-space-4);
        margin-bottom: var(--rs-space-4);
        min-width: 0;
      }
      .boundary-head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
        min-width: 0;
      }
      .boundary-title {
        flex: 1;
        min-width: 0;
        margin: 0;
        font-size: var(--rs-font-lg);
        font-weight: 500;
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }
      .boundary-fields {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        min-width: 0;
      }
      .boundary-fields ha-entity-picker {
        width: 100%;
      }
      .mirrored-block {
        color: var(--rs-text-secondary);
        font-size: var(--rs-font-size-sm);
        line-height: 1.5;
        padding: var(--rs-space-2) 0;
      }
      .mirrored-block .mirrored-head {
        color: var(--primary-text-color);
        font-size: var(--rs-font-md);
      }
      .error {
        color: var(--rs-error-color, var(--warning-color, red));
        font-size: var(--rs-font-size-sm);
      }
      .add-row {
        display: flex;
        margin: var(--rs-space-2) 0 var(--rs-space-4);
      }
      .draft-actions {
        display: flex;
        gap: var(--rs-space-2);
        align-items: center;
      }
    `]}connectedCallback(){super.connectedCallback(),this._fetchNeighbors()}willUpdate(e){(e.has(`areaId`)&&this.areaId||e.has(`editing`)&&this.editing)&&this._fetchNeighbors()}async _fetchNeighbors(){if(this.hass)try{let e=await this.hass.callWS({type:`thermalaccountant/rooms/list`}),t=Array.isArray(e.rooms)?e.rooms.map(e=>[e.area_id??``,e]):Object.entries(e.rooms??{}),n=new Set,r=new Map;for(let[e,i]of t){let t=e||i.area_id||``;t&&(n.add(t),i.display_name&&r.set(t,i.display_name))}let i=[],a=this.hass.areas??{};for(let e of Object.values(a))e.area_id!==this.areaId&&i.push({id:e.area_id,name:r.get(e.area_id)||e.name||e.area_id,configured:n.has(e.area_id)});if(!Object.keys(a).length)for(let e of n)e!==this.areaId&&i.push({id:e,name:r.get(e)||e,configured:!0});i.sort((e,t)=>e.configured===t.configured?e.name.localeCompare(t.name):e.configured?-1:1),this._neighbors=i,this._configuredIds=n;let o=e.zone_graph?.rooms?.[this.areaId]??[];this._mirrored=o.filter(e=>e.mirrored&&e.other).map(e=>({other:e.other,declaredBy:e.declared_by||e.other,kind:e.kind===`door`?`door`:`opening`,state:e.state??``}))}catch{this._neighbors=[],this._mirrored=[]}}async _ensureConfigured(e){if(!e||this._configuredIds.has(e))return!0;try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e})}catch(e){return this._error=e?.message??String(e),this.requestUpdate(),!1}return this._configuredIds=new Set([...this._configuredIds,e]),this._neighbors=[...this._neighbors].sort((t,n)=>t.id===e?-1:+(n.id===e)),this._neighbors=this._neighbors.map(t=>t.id===e?{...t,configured:!0}:t),!0}async _pickNeighbor(e,t,n){if(n&&e===`new`){this._creatingSection=!0,this.requestUpdate();return}this._error=``;let r=e;r&&!await this._ensureConfigured(r)?this.requestUpdate():t(r?{neighbor_area_id:r}:{neighbor_area_id:void 0})}async _createSection(){let e=this._newSectionName.trim();if(e)try{let t=Object.values(this.hass.areas??{}).find(t=>t.name.toLocaleLowerCase()===e.toLocaleLowerCase())?.area_id??``;if(!t){let n=await this.hass.callWS({type:`config/area_registry/create`,name:e});t=n.area_id,t&&!this._neighbors.some(e=>e.id===t)&&(this._neighbors=[...this._neighbors,{id:t,name:n.name||e,configured:!1}])}if(!t||!await this._ensureConfigured(t))return;this._creatingSection=!1,this._newSectionName=``,this._patchDraft({neighbor_area_id:t}),this._fetchNeighbors()}catch(e){this._error=e?.message??String(e),this.requestUpdate()}}_emit(e){this.dispatchEvent(new CustomEvent(`boundaries-changed`,{detail:{boundaries:e},bubbles:!0,composed:!0}))}_patch(e,t){this._emit(this.boundaries.map(n=>n.id===e.id?{...n,...t}:n))}_patchDraft(e){this._draft={...this._draft,...e},this.requestUpdate()}_remove(e){this._emit(this.boundaries.filter(t=>t.id!==e))}_startAdd(){this._draft={id:Sa(),kind:`opening`,default_state:`closed`},this._error=``,this._adding=!0}async _saveDraft(){this._draft.neighbor_area_id?(this._emit([...this.boundaries,this._draft]),this._adding=!1,this._error=``):this._error=D(`detail.boundaries.err_no_neighbor`,this.hass.language)}_neighborById(e){return this._neighbors.find(t=>t.id===e)}_heading(e,t,n){let r=D(e===`door`?`detail.boundaries.kind_door`:`detail.boundaries.kind_opening`,n),i=this._neighborById(t)?.name??t;return`${r} ${D(`detail.boundaries.to`,n)} ${i}`}_doorStateNote(e,t){if(e.kind!==`door`)return``;if(!e.sensor_entity)return D(`detail.boundaries.state_default`,t,{state:D(`detail.boundaries.state_${e.default_state??`closed`}`,t)});let n=this.hass.states[e.sensor_entity]?.state;return D(n===`on`?`detail.boundaries.state_open`:n===`off`?`detail.boundaries.state_closed`:`detail.boundaries.state_unknown`,t)}_mirroredSecondary(e,t){let n=[];e.kind===`door`&&(e.state===`open`?n.push(D(`detail.boundaries.state_open`,t)):e.state===`closed`?n.push(D(`detail.boundaries.state_closed`,t)):e.state&&n.push(D(`detail.boundaries.state_unknown`,t)));let r=this._neighborById(e.declaredBy)?.name??e.declaredBy;return n.push(D(`detail.boundaries.declared_in`,t,{name:r})),n.join(` · `)}_kindIcon(e){return e===`door`?`mdi:door-open`:`mdi:transit-connection-horizontal`}render(){let e=this.hass.language;return this.editing?v`
      ${this._error&&!this._adding?v`<div class="error">${this._error}</div>`:b}
      ${this.boundaries.map(t=>this._renderEditorBlock(t,e))}
      ${this._mirrored.length?v`
              <p class="hint">${D(`detail.boundaries.mirrored_hint`,e)}</p>
              ${this._mirrored.map(t=>v`<div class="mirrored-block">
                    <div class="mirrored-head">${this._heading(t.kind,t.other,e)}</div>
                    <div>${this._mirroredSecondary(t,e)}</div>
                  </div>`)}
            `:b}
      ${this._adding?this._renderDraft(e):v`<div class="add-row">
              <ha-button appearance="outlined" @click=${this._startAdd}>
                ${D(`detail.boundaries.add`,e)}
              </ha-button>
            </div>`}
    `:this._renderView(e)}_renderAddRow(e){return v`<rs-list-row
      clickable
      chevron
      plain-icon
      variant="primary"
      icon="mdi:plus"
      .heading=${D(`detail.boundaries.add`,e)}
      .secondary=${D(this._mirrored.length?`detail.boundaries.add_hint`:`detail.boundaries.none`,e)}
      @row-click=${this._fireEdit}
    ></rs-list-row>`}_renderView(e){return!this.boundaries.length&&!this._mirrored.length?this._renderAddRow(e):v`
      ${this.boundaries.map(t=>v`<rs-list-row
            clickable
            chevron
            wrap
            icon=${this._kindIcon(t.kind)}
            .heading=${this._heading(t.kind,t.neighbor_area_id??``,e)}
            .secondary=${this._doorStateNote(t,e)}
            @row-click=${this._fireEdit}
          ></rs-list-row>`)}
      ${this._mirrored.map(t=>v`<rs-list-row
            wrap
            icon=${this._kindIcon(t.kind)}
            .heading=${this._heading(t.kind,t.other,e)}
            .secondary=${this._mirroredSecondary(t,e)}
          ></rs-list-row>`)}
      ${this.boundaries.length?b:this._renderAddRow(e)}
    `}_blockTitle(e,t){return e.neighbor_area_id?this._heading(e.kind,e.neighbor_area_id,t):D(`detail.boundaries.new_connection`,t)}_renderEditorBlock(e,t){return v`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(e,t)}</h4>
        <rs-icon-button
          size="sm"
          icon="mdi:trash-can-outline"
          label=${D(`detail.boundaries.delete`,t)}
          @click=${()=>this._remove(e.id)}
        ></rs-icon-button>
      </div>
      ${this._renderBoundaryFields(e,t,t=>this._patch(e,t),!1)}
    </div>`}_renderDraft(e){return v`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(this._draft,e)}</h4>
      </div>
      <div class="hint">${D(`detail.boundaries.add_hint`,e)}</div>
      ${this._renderBoundaryFields(this._draft,e,e=>this._patchDraft(e),!0)}
      ${this._error?v`<div class="error">${this._error}</div>`:b}
      <div class="draft-actions">
        <ha-button @click=${()=>void this._saveDraft()}>
          ${D(`detail.boundaries.save`,e)}
        </ha-button>
        <ha-button appearance="plain" @click=${()=>this._adding=!1}>
          ${D(`detail.boundaries.cancel`,e)}
        </ha-button>
      </div>
    </div>`}_takenIds(e){let t=new Set(this.boundaries.filter(t=>t.id!==e&&t.neighbor_area_id).map(e=>e.neighbor_area_id));for(let e of this._mirrored)t.add(e.other);return t}_renderBoundaryFields(e,t,n,r){let i=e.neighbor_area_id??``,a=this._takenIds(r?void 0:e.id);a.delete(i);let o=D(`card.not_set_up`,t);return v`<div class="boundary-fields">
      <rs-field .label=${D(`detail.boundaries.neighbor`,t)}>
        <select
          .value=${i}
          @change=${e=>void this._pickNeighbor(e.target.value,n,r)}
        >
          <option value="">-</option>
          ${this._neighbors.filter(e=>!a.has(e.id)).map(e=>v`<option value=${e.id} ?selected=${e.id===i}>
                  ${e.name}${e.configured?``:` (${o})`}
                </option>`)}
          ${r?v`<option value="new">${D(`detail.boundaries.new_section`,t)}</option>`:b}
        </select>
      </rs-field>
      ${r&&this._creatingSection?v`<div class="draft-actions">
              <input
                type="text"
                part="input"
                placeholder=${D(`detail.boundaries.section_name`,t)}
                .value=${this._newSectionName}
                @input=${e=>this._newSectionName=e.target.value}
              />
              <ha-button @click=${()=>void this._createSection()}>
                ${D(`detail.boundaries.create_section`,t)}
              </ha-button>
            </div>`:b}
      <rs-segmented
        wrap
        .label=${D(`detail.boundaries.kind`,t)}
        .options=${[{value:`opening`,label:D(`detail.boundaries.kind_opening`,t)},{value:`door`,label:D(`detail.boundaries.kind_door`,t)}]}
        .value=${e.kind}
        @value-changed=${e=>n({kind:e.detail.value})}
      ></rs-segmented>
      ${e.kind===`door`?v`
              <ha-entity-picker
                .hass=${this.hass}
                .includeDomains=${[`binary_sensor`]}
                .value=${e.sensor_entity??``}
                .label=${D(`detail.boundaries.sensor`,t)}
                @value-changed=${e=>n({sensor_entity:e.detail?.value??``})}
              ></ha-entity-picker>
              ${e.sensor_entity?b:v`<rs-segmented
                      wrap
                      .label=${D(`detail.boundaries.default_state`,t)}
                      .options=${[{value:`open`,label:D(`detail.boundaries.state_open`,t)},{value:`closed`,label:D(`detail.boundaries.state_closed`,t)}]}
                      .value=${e.default_state??`closed`}
                      @value-changed=${e=>n({default_state:e.detail.value})}
                    ></rs-segmented>`}
            `:b}
    </div>`}};I([w({attribute:!1})],Ca.prototype,`hass`,void 0),I([w({type:String})],Ca.prototype,`areaId`,void 0),I([w({type:Boolean})],Ca.prototype,`editing`,void 0),I([w({type:Array})],Ca.prototype,`boundaries`,void 0),I([T()],Ca.prototype,`_neighbors`,void 0),I([T()],Ca.prototype,`_configuredIds`,void 0),I([T()],Ca.prototype,`_mirrored`,void 0),I([T()],Ca.prototype,`_adding`,void 0),I([T()],Ca.prototype,`_draft`,void 0),I([T()],Ca.prototype,`_newSectionName`,void 0),I([T()],Ca.prototype,`_creatingSection`,void 0),I([T()],Ca.prototype,`_error`,void 0),Ca=I([C(`rs-boundaries-section`)],Ca),S(),E(),L();var wa=class extends x{constructor(...e){super(...e),this.heading=``,this.aside=``,this.info=``,this.unclipped=!1}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      ha-card {
        overflow: hidden;
        padding-bottom: var(--rs-space-2);
      }

      :host([unclipped]) ha-card {
        overflow: visible;
      }

      ha-card.headless {
        padding-top: var(--rs-space-2);
      }

      .head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        padding: var(--rs-space-4) var(--rs-space-4) var(--rs-space-1);
        min-height: 28px;
      }

      h3 {
        margin: 0;
        font-size: var(--rs-font-lg);
        font-weight: 500;
        line-height: 24px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .grow {
        flex: 1;
      }

      .aside {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
    `]}render(){return this.heading?v`<ha-card>
      <div class="head">
        <h3>${this.heading}</h3>
        ${this.info?v`<rs-info-icon .text=${this.info}></rs-info-icon>`:b}
        <slot name="header-extras"></slot>
        <span class="grow"></span>
        ${this.aside?v`<span class="aside">${this.aside}</span>`:b}
        <slot name="header-end"></slot>
      </div>
      <slot></slot>
    </ha-card>`:v`<ha-card class="headless"><slot></slot></ha-card>`}};I([w({type:String})],wa.prototype,`heading`,void 0),I([w({type:String})],wa.prototype,`aside`,void 0),I([w({type:String})],wa.prototype,`info`,void 0),I([w({type:Boolean,reflect:!0})],wa.prototype,`unclipped`,void 0),wa=I([C(`rs-list-card`)],wa);var Ta={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ea=e=>(...t)=>({_$litDirective$:e,values:t}),Da=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};Xe();var Oa=class extends Da{constructor(e){if(super(e),this.it=b,e.type!==Ta.CHILD)throw Error(this.constructor.directiveName+`() can only be used in child bindings`)}render(e){if(e===b||e==null)return this._t=void 0,this.it=e;if(e===Fe)return e;if(typeof e!=`string`)throw Error(this.constructor.directiveName+`() called with a non-string value`);if(e===this.it)return this._t;this.it=e;let t=[e];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};Oa.directiveName=`unsafeHTML`,Oa.resultType=1;var ka=Ea(Oa);S();var Aa=l`
  /* YAML code block for info panels (slotted into edit dialogs) */
  .yaml-block {
    background: var(--code-editor-background-color, rgba(0, 0, 0, 0.35));
    border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
    border-radius: 6px;
    padding: 10px 14px;
    margin: 8px 0;
    font-family: var(--code-font-family, monospace);
    font-size: 12px;
    line-height: 1.6;
    white-space: pre;
    overflow-x: auto;
    color: var(--primary-text-color);
  }
  .yaml-key {
    color: var(--primary-color);
  }
  .yaml-value {
    color: var(--accent-color);
  }

  .helper-link {
    display: inline-block;
    margin-top: 12px;
    color: var(--primary-color);
    font-size: 12px;
    text-decoration: none;
  }

  .helper-link:hover {
    text-decoration: underline;
  }
`;function ja(e){return v`<div slot="info">
    <p><strong>${D(`schedule.help_temps_title`,e)}</strong></p>
    <p>${D(`schedule.help_temps`,e)}</p>
    <ol style="margin: 4px 0 0 0; padding-left: 20px; line-height: 1.8">
      <li>${ka(D(`schedule.help_temps_1`,e))}</li>
      <li>${ka(D(`schedule.help_temps_2`,e))}</li>
      <li>${ka(D(`schedule.help_temps_3`,e))}</li>
      <li>${ka(D(`schedule.help_temps_4`,e))}</li>
    </ol>
    <p>${D(`schedule.help_temps_adjust`,e)}</p>
  </div>`}function Ma(e){return v`<div slot="info">
    <p>${D(`detail.price.info`,e)}</p>
  </div>`}function Na(e){return v`<div slot="info">
    <p><strong>${D(`schedule.help_block_title`,e)}</strong></p>
    <p>${ka(D(`schedule.help_block`,e))}</p>
    <div class="yaml-block">
      ${ka(`<span class="yaml-key">schedule</span>:
  <span class="yaml-key">living_room_heating</span>:
    <span class="yaml-key">name</span>: <span class="yaml-value">Living Room Heating</span>
    <span class="yaml-key">monday</span>:
      - <span class="yaml-key">from</span>: <span class="yaml-value">"06:00:00"</span>
        <span class="yaml-key">to</span>: <span class="yaml-value">"08:00:00"</span>
        <span class="yaml-key">data</span>:
          <span class="yaml-key">temperature</span>: <span class="yaml-value">23</span>
      - <span class="yaml-key">from</span>: <span class="yaml-value">"17:00:00"</span>
        <span class="yaml-key">to</span>: <span class="yaml-value">"22:00:00"</span>
        <span class="yaml-key">data</span>:
          <span class="yaml-key">temperature</span>: <span class="yaml-value">21.5</span>`)}
    </div>
    <p style="margin-top: 8px">${ka(D(`schedule.help_block_note`,e))}</p>
    <p style="margin-top: 12px">
      <strong>${D(`schedule.help_split_title`,e)}</strong>
    </p>
    <p>${ka(D(`schedule.help_split`,e))}</p>
    <div class="yaml-block">
      ${ka(`- <span class="yaml-key">from</span>: <span class="yaml-value">"06:00:00"</span>
  <span class="yaml-key">to</span>: <span class="yaml-value">"08:00:00"</span>
  <span class="yaml-key">data</span>:
    <span class="yaml-key">heat_temperature</span>: <span class="yaml-value">21</span>
    <span class="yaml-key">cool_temperature</span>: <span class="yaml-value">24</span>`)}
    </div>
    <p style="margin-top: 8px">${ka(D(`schedule.help_split_note`,e))}</p>
    <p style="margin-top: 12px">
      <strong>${D(`schedule.help_multi_title`,e)}</strong>
    </p>
    <p>${ka(D(`schedule.help_multi`,e))}</p>
  </div>`}function Pa(e){return v`<div slot="info">
    <p>${D(`devices.info.intro`,e)}</p>
  </div>`}function Fa(e){return v`<div slot="info">
    <p>${D(`sensors.help`,e)}</p>
  </div>`}function Ia(e){return v`<div slot="info">
    <b>${D(`presence.room_help_header`,e)}</b><br />
    ${D(`presence.room_help_body`,e)}
    <br /><br />
    <b>${D(`presence.help_ignore_title`,e)}</b><br />
    ${D(`presence.help_ignore_body`,e)}
  </div>`}function La(e){return v`<div slot="info">
    <b>${D(`covers.info.selection_title`,e)}</b><br />
    ${D(`covers.info.selection_body`,e)}
    <br /><br />
    <b>${D(`covers.info.schedule_title`,e)}</b><br />
    ${D(`covers.info.schedule_body`,e)}
    <div class="yaml-block">
      ${ka(`<span class="yaml-key">schedule</span>:
  <span class="yaml-key">cover_evening</span>:
    <span class="yaml-key">name</span>: <span class="yaml-value">Cover Evening</span>
    <span class="yaml-key">monday</span>:
      - <span class="yaml-key">from</span>: <span class="yaml-value">"20:00:00"</span>
        <span class="yaml-key">to</span>: <span class="yaml-value">"24:00:00"</span>
        <span class="yaml-key">data</span>:
          <span class="yaml-key">position</span>: <span class="yaml-value">10</span>`)}
    </div>
    <b>${D(`covers.info.solar_title`,e)}</b><br />
    ${D(`covers.info.solar_body`,e)}
    <br /><br />
    <b>${D(`covers.info.night_title`,e)}</b><br />
    ${D(`covers.info.night_body`,e)}
    <br /><br />
    <b>${D(`covers.info.override_title`,e)}</b><br />
    ${D(`covers.info.override_body`,e)}
    <br /><br />
    <b>${D(`covers.info.priority_title`,e)}</b><br />
    ${D(`covers.info.priority_body`,e)}
    <br /><br />
    <b>${D(`covers.info.entities_title`,e)}</b><br />
    ${D(`covers.info.entities_body`,e)}
  </div>`}function Ra(e){return v`<div slot="info">
    <p>${D(`detail.boundaries.help_body`,e)}</p>
  </div>`}function za(e){return v`<div slot="info">
    <b>${D(`heat_source.help_title`,e)}</b><br />
    ${D(`heat_source.help_body`,e)}
  </div>`}S(),E(),L();var G=(e,t)=>({prop:e,read:t}),Ba=(e,t)=>({prop:e,read:t,toState:e=>new Set(e),toPayload:e=>[...e]});function Va(e){return e.devices?.length?[...e.devices]:[...(e.thermostats??[]).map(t=>({entity_id:t,type:`trv`,role:`auto`,heating_system_type:e.heating_system_type??``})),...(e.acs??[]).map(e=>({entity_id:e,type:`ac`,role:`auto`}))]}var Ha=[[`devices`,G(`_devices`,e=>e?Va(e):[])],[`temperature_sensor`,G(`_selectedTempSensor`,e=>e?.temperature_sensor??``)],[`humidity_sensor`,G(`_selectedHumiditySensor`,e=>e?.humidity_sensor??``)],[`occupancy_sensors`,Ba(`_selectedOccupancySensors`,e=>e?.occupancy_sensors??[])],[`occupancy_eco_enabled`,G(`_occupancyEcoEnabled`,e=>e?.occupancy_eco_enabled??!1)],[`occupancy_eco_delay`,G(`_occupancyEcoDelay`,e=>e?.occupancy_eco_delay??15)],[`occupancy_manual_enabled`,G(`_occupancyManualEnabled`,e=>e?.occupancy_manual_enabled??!1)],[`occupancy_manual_resume_delay`,G(`_occupancyManualResumeDelay`,e=>e?.occupancy_manual_resume_delay??15)],[`co2_sensor`,G(`_co2Sensor`,e=>e?.co2_sensor??``)],[`backup_temperature_sensors`,G(`_backupTempSensors`,e=>e?.backup_temperature_sensors??[])],[`sensor_calibration`,G(`_sensorCalibration`,e=>e?.sensor_calibration??{})],[`sensor_calibrate_from`,G(`_sensorCalibrateFrom`,e=>e?.sensor_calibrate_from??{})],[`sensor_auto_calibrate`,G(`_sensorAutoCalibrate`,e=>e?.sensor_auto_calibrate??!0)],[`sensor_frozen_check`,G(`_sensorFrozenCheck`,e=>e?.sensor_frozen_check??null)],[`backup_humidity_sensors`,G(`_backupHumiditySensors`,e=>e?.backup_humidity_sensors??[])],[`backup_co2_sensors`,G(`_backupCo2Sensors`,e=>e?.backup_co2_sensors??[])],[`backup_voc_sensors`,G(`_backupVocSensors`,e=>e?.backup_voc_sensors??[])],[`backup_ventilation_sensors`,G(`_backupVentilationSensors`,e=>e?.backup_ventilation_sensors??[])],[`sensor_groups`,G(`_sensorGroups`,e=>e?.sensor_groups??{})],[`co2_threshold`,G(`_co2Threshold`,e=>e?.co2_threshold??1e3)],[`voc_sensor`,G(`_vocSensor`,e=>e?.voc_sensor??``)],[`voc_threshold`,G(`_vocThreshold`,e=>e?.voc_threshold??null)],[`ventilation_entity`,G(`_ventilationEntity`,e=>e?.ventilation_entity??``)],[`preheat_enabled`,G(`_preheatEnabled`,e=>e?.preheat_enabled??!0)],[`follow_device_setpoint`,G(`_followDeviceSetpoint`,e=>e?.follow_device_setpoint??!1)],[`device_override_hold_minutes`,G(`_deviceOverrideHoldMinutes`,e=>e?.device_override_hold_minutes??null)],[`price_shift`,G(`_priceShift`,e=>e?.price_shift??0)],[`tou_store_enabled`,G(`_touStoreEnabled`,e=>e?.tou_store_enabled??!1)],[`tou_overrides`,G(`_touOverrides`,e=>e?.tou_overrides??[])],[`tou_schedule_enabled`,G(`_touScheduleEnabled`,e=>e?.tou_schedule_enabled??!1)],[`tou_heat_min`,G(`_touHeatMin`,e=>e?.tou_heat_min??null)],[`tou_heat_max`,G(`_touHeatMax`,e=>e?.tou_heat_max??null)],[`tou_cool_min`,G(`_touCoolMin`,e=>e?.tou_cool_min??null)],[`tou_cool_max`,G(`_touCoolMax`,e=>e?.tou_cool_max??null)],[`tou_swing`,G(`_touSwing`,e=>e?.tou_swing??null)],[`window_sensors`,Ba(`_selectedWindowSensors`,e=>e?.window_sensors??[])],[`window_open_delay`,G(`_windowOpenDelay`,e=>e?.window_open_delay??0)],[`window_close_delay`,G(`_windowCloseDelay`,e=>e?.window_close_delay??0)],[`ancillary_sources`,G(`_ancillarySources`,e=>e?.ancillary_sources??[])],[`interior_boundaries`,G(`_boundaries`,e=>e?.interior_boundaries??[])],[`climate_mode`,G(`_climateMode`,e=>e?.climate_mode??`auto`)],[`schedules`,G(`_schedules`,e=>e?.schedules??[])],[`schedule_selector_entity`,G(`_scheduleSelectorEntity`,e=>e?.schedule_selector_entity??``)],[`comfort_heat`,G(`_comfortHeat`,e=>e?.comfort_heat??e?.comfort_temp??21)],[`comfort_cool`,G(`_comfortCool`,e=>e?.comfort_cool??24)],[`eco_heat`,G(`_ecoHeat`,e=>e?.eco_heat??e?.eco_temp??17)],[`eco_cool`,G(`_ecoCool`,e=>e?.eco_cool??27)],[`presence_persons`,{...G(`_selectedPresencePersons`,e=>e?.presence_persons??[]),toPayload:e=>e.filter(e=>e)}],[`display_name`,G(`_displayName`,e=>e?.display_name??``)],[`covers`,Ba(`_selectedCovers`,e=>e?.covers??[])],[`climate_control_enabled`,G(`_climateControlEnabled`,e=>e?.climate_control_enabled??!0)],[`covers_auto_enabled`,G(`_coversAutoEnabled`,e=>e?.covers_auto_enabled??!1)],[`covers_deploy_threshold`,G(`_coversDeployThreshold`,e=>e?.covers_deploy_threshold??1.5)],[`covers_min_position`,G(`_coversMinPosition`,e=>e?.covers_min_position??0)],[`covers_override_minutes`,G(`_coversOverrideMinutes`,e=>e?.covers_override_minutes??60)],[`cover_schedules`,G(`_coverSchedules`,e=>e?.cover_schedules??[])],[`cover_schedule_selector_entity`,G(`_coverScheduleSelectorEntity`,e=>e?.cover_schedule_selector_entity??``)],[`covers_night_close`,G(`_coversNightClose`,e=>e?.covers_night_close??!1)],[`covers_night_position`,G(`_coversNightPosition`,e=>e?.covers_night_position??0)],[`covers_snap_deploy`,G(`_coversSnapDeploy`,e=>e?.covers_snap_deploy??!1)],[`covers_window_hold`,G(`_coversWindowHold`,e=>e?.covers_window_hold??!1)],[`cover_orientations`,G(`_coverOrientations`,e=>e?.cover_orientations??{})],[`covers_night_close_elevation`,G(`_coversNightCloseElevation`,e=>e?.covers_night_close_elevation??0)],[`covers_night_close_offset_minutes`,G(`_coversNightCloseOffsetMinutes`,e=>e?.covers_night_close_offset_minutes??0)],[`covers_outdoor_min_temp`,G(`_coversOutdoorMinTemp`,e=>e?.covers_outdoor_min_temp??10)],[`cover_min_positions`,G(`_coverMinPositions`,e=>e?.cover_min_positions??{})],[`ignore_presence`,G(`_ignorePresence`,e=>e?.ignore_presence??!1)],[`is_outdoor`,G(`_isOutdoor`,e=>e?.is_outdoor??!1)],[`valve_protection_exclude`,Ba(`_valveProtectionExclude`,e=>e?.valve_protection_exclude??[])],[`heat_source_orchestration`,G(`_heatSourceOrchestration`,e=>e?.heat_source_orchestration??!1)],[`heat_source_primary_delta`,G(`_heatSourcePrimaryDelta`,e=>e?.heat_source_primary_delta??1.5)],[`heat_source_outdoor_threshold`,G(`_heatSourceOutdoorThreshold`,e=>e?.heat_source_outdoor_threshold??5)],[`heat_source_ac_min_outdoor`,G(`_heatSourceAcMinOutdoor`,e=>e?.heat_source_ac_min_outdoor??-15)],[`heat_source_price_aware`,G(`_heatSourcePriceAware`,e=>e?.heat_source_price_aware??!1)]],Ua=(e,t)=>JSON.stringify(e)===JSON.stringify(t),Wa=15e3,K=class extends x{constructor(...e){super(...e),this.config=null,this.rooms={},this.zoneTemps={},this.presenceEnabled=!1,this.priceConfigured=!1,this.touEnabled=!1,this.touRules=[],this.compressorGroups=[],this.touLimits=gt,this.extraTiers=[],this.presencePersons=[],this.climateControlActive=!0,this.sensorFrozenCheckEnabled=!1,this.sensorAutoCalibrateEnabled=!0,this.scheduleOffAction=`eco`,this.presenceAwayAction=`eco`,this.valveProtectionEnabled=!1,this.controlMode=`rhc`,this.coilDryEnabled=!1,this.coilDryMinutes=20,this.coilDryMode=`fan_only`,this.coilDryFanMode=`low`,this.outdoorTemp=null,this.vacationActive=!1,this.vacationUntil=null,this._devices=[],this._selectedTempSensor=``,this._selectedHumiditySensor=``,this._selectedOccupancySensors=new Set,this._occupancyEcoEnabled=!1,this._preheatEnabled=!0,this._followDeviceSetpoint=!1,this._deviceOverrideHoldMinutes=null,this._priceShift=0,this._touStoreEnabled=!1,this._touOverrides=[],this._touScheduleEnabled=!1,this._touHeatMin=null,this._touHeatMax=null,this._touCoolMin=null,this._touCoolMax=null,this._touSwing=null,this._heatSourcePriceAware=!1,this._occupancyEcoDelay=15,this._occupancyManualEnabled=!1,this._occupancyManualResumeDelay=15,this._co2Sensor=``,this._backupTempSensors=[],this._sensorCalibration={},this._sensorCalibrateFrom={},this._sensorAutoCalibrate=!0,this._sensorFrozenCheck=null,this._backupHumiditySensors=[],this._backupCo2Sensors=[],this._backupVocSensors=[],this._backupVentilationSensors=[],this._sensorGroups={},this._co2Threshold=St,this._vocSensor=``,this._vocThreshold=null,this._ventilationEntity=``,this._selectedWindowSensors=new Set,this._windowOpenDelay=0,this._windowCloseDelay=0,this._ancillarySources=[],this._boundaries=[],this._climateMode=`auto`,this._schedules=[],this._scheduleSelectorEntity=``,this._comfortHeat=21,this._comfortCool=24,this._ecoHeat=17,this._ecoCool=27,this._error=``,this._dirty=!1,this._editing=null,this._selectedPresencePersons=[],this._displayName=``,this._selectedCovers=new Set,this._coversAutoEnabled=!1,this._coversDeployThreshold=1.5,this._coversMinPosition=0,this._coversOverrideMinutes=60,this._coverSchedules=[],this._coverScheduleSelectorEntity=``,this._coversNightClose=!1,this._coversNightPosition=0,this._coversSnapDeploy=!1,this._coversWindowHold=!1,this._coverOrientations={},this._coversNightCloseElevation=0,this._coversNightCloseOffsetMinutes=0,this._coversOutdoorMinTemp=10,this._coverMinPositions={},this._ignorePresence=!1,this._isOutdoor=!1,this._valveProtectionExclude=new Set,this._climateControlEnabled=!0,this._heatSourceOrchestration=!1,this._heatSourcePrimaryDelta=1.5,this._heatSourceOutdoorThreshold=5,this._heatSourceAcMinOutdoor=-15,this._optimisticCoverResume=!1,this._override=mn,this._focusDevice=``,this._confirmDelete=!1,this._deleting=!1,this._deleteError=``,this._prevAreaId=null,this._stored=null,this._storedArea=null,this._unconfirmed=new Map,this._openEdit=e=>t=>{t?.stopPropagation(),this._focusDevice=``,this._editing=e},this._closeEdit=()=>{if(this._editing===`rules`){let e=this.renderRoot.querySelector(`rs-edit-dialog rs-tou-rules`);if(e&&!e.flushPending())return}this._editing=null,this._focusDevice=``},this._onDeleteCancel=()=>{this._deleting||(this._confirmDelete=!1)}}static{this.styles=[F,Aa,l`
      :host {
        display: block;
        max-width: 1240px;
        margin: 0 auto;
      }

      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--rs-space-4);
        align-items: start;
      }

      .col {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-4);
        min-width: 0;
      }

      @media (min-width: 960px) {
        .layout {
          grid-template-columns: minmax(320px, 420px) minmax(0, 1fr);
        }

        /* sticky only while it fits; a taller column scrolls with the page */
        .col.left {
          position: sticky;
          top: var(--rs-sticky-top, 72px);
          max-height: calc(100vh - var(--rs-sticky-top, 72px) - 16px);
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
        }
      }

      .mode {
        padding: var(--rs-space-1) var(--rs-space-4) var(--rs-space-4);
      }

      .mode-label {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        margin: var(--rs-space-2) 0 6px;
      }

      .mode-desc {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        margin-top: var(--rs-space-2);
        line-height: 1.4;
      }

      .error {
        color: var(--rs-err-text);
        font-size: 13px;
      }
    `]}connectedCallback(){super.connectedCallback(),this._initFromConfig()}disconnectedCallback(){super.disconnectedCallback(),this._flushSave()}willUpdate(){let e=this.config?.area_id??this.area?.area_id??null;this._prevAreaId&&e!==this._prevAreaId&&this._flushSave(this._prevAreaId)}updated(e){let t=this.config?.area_id??this.area?.area_id??null;t===this._prevAreaId?e.has(`config`)&&this.config&&(this._stored===null&&!this._dirty?this._initFromConfig():this._adoptFromConfig()):(this._initFromConfig(),this._prevAreaId=t),e.has(`config`)&&this._optimisticCoverResume&&!this.config?.live?.cover_auto_paused&&(this._optimisticCoverResume=!1)}_initFromConfig(){let e=Object.fromEntries(Ha.map(([e,t])=>[e,t.read(this.config)]));this._applyFields(e),this._stored=this.config?e:null,this._storedArea=this.config?.area_id??this.area?.area_id??null,this._unconfirmed=new Map,this._dirty=!1}_adoptFromConfig(){let e=Object.fromEntries(Ha.map(([e,t])=>[e,t.read(this.config)])),t={...this._stored??{}},n=this._localFields(),r={},i=Date.now();for(let[a,o]of Object.entries(e)){let e=this._unconfirmed.get(a);if(e){if(!Ua(o,e.value)&&i-e.at<Wa)continue;this._unconfirmed.delete(a)}!Ua(o,t[a])&&Ua(n[a],t[a])&&(r[a]=o),t[a]=o}this._applyFields(r),this._stored=t}_applyFields(e){let t=this;for(let[n,r]of Ha)n in e&&(t[r.prop]=r.toState?r.toState(e[n]):e[n])}_localFields(){let e=this;return Object.fromEntries(Ha.map(([t,n])=>{let r=e[n.prop];return[t,n.toPayload?n.toPayload(r):r]}))}_onScheduleEditClick(e){e.stopPropagation(),this._focusDevice=``,this._editing=e.detail?.part??`schedule`}_onDevicesEditClick(e){e.stopPropagation(),this._focusDevice=e.detail?.entityId??``,this._editing=`devices`}_onOverrideState(e){e.stopPropagation(),this._override=e.detail}_onOpenAnalytics(){this.dispatchEvent(new CustomEvent(`open-analytics`,{bubbles:!0,composed:!0}))}_onDeleteClick(){this._deleteError=``,this._confirmDelete=!0}async _onDeleteConfirm(){this._deleting=!0,this._deleteError=``;try{await this.hass.callWS({type:`thermalaccountant/rooms/delete`,area_id:this.area.area_id}),this._confirmDelete=!1,this.dispatchEvent(new CustomEvent(`room-deleted`,{bubbles:!0,composed:!0}))}catch(e){let t=this.hass.language;this._deleteError=B(e,D(`detail.delete_error`,t),t)}finally{this._deleting=!1}}render(){if(!this.area)return b;let e=this.hass.language,t=this._isOutdoor;return v`
      <div class="layout">
        <div class="col left">
          <rs-room-hero
            .hass=${this.hass}
            .area=${this.area}
            .config=${this.config}
            .isOutdoor=${t}
            .overrideInfo=${this._override}
            .climateControlActive=${this.climateControlActive&&this._climateControlEnabled}
            .controlMode=${this.controlMode}
            .outdoorTemp=${this.outdoorTemp}
            .vacationActive=${this.vacationActive}
            .vacationUntil=${this.vacationUntil}
            @display-name-changed=${this._onDisplayNameChanged}
          >
            ${this.config&&!t?v`<rs-override-section
                    slot="control"
                    .hass=${this.hass}
                    .config=${this.config}
                    .climateMode=${this._climateMode}
                    .comfortHeat=${this._comfortHeat}
                    .comfortCool=${this._comfortCool}
                    .ecoHeat=${this._ecoHeat}
                    .ecoCool=${this._ecoCool}
                    .language=${e}
                    .disabled=${!(this.climateControlActive&&this._climateControlEnabled)}
                    .deviceOverrideHold=${this._deviceOverrideHoldMinutes}
                    @override-state=${this._onOverrideState}
                    @hold-changed=${this._onHoldChanged}
                  ></rs-override-section>`:b}
          </rs-room-hero>
          ${t?b:this._renderControlCard()}
        </div>
        <div class="col right">
          ${t?this._renderSensorsCard():this._renderSectionCards()}
          ${this._renderRoomCard()}
          ${this._error&&this._editing===null?v`<div class="error" role="alert">${this._error}</div>`:b}
        </div>
      </div>
      ${this._renderEditDialog()} ${this._renderDeleteDialog()}
    `}_renderControlCard(){let e=this.hass.language,t=Pi(this._devices,this.hass),n=[{value:`auto`,key:`mode.auto`,icon:`mdi:autorenew`,desc:!(this._devices.length>0)||t.heat&&t.cool?`mode.auto_desc`:t.heat?`mode.auto_desc_heat`:`mode.auto_desc_cool`,fits:!0},{value:`heat_only`,key:`mode.heat_only`,icon:`mdi:fire`,desc:t.mixed?`mode.heat_only_desc`:`mode.heat_only_desc_plain`,fits:Fi(`heat_only`,this._devices,t)},{value:`cool_only`,key:`mode.cool_only`,icon:`mdi:snowflake`,desc:this._devices.some(e=>e.type===`trv`)?`mode.cool_only_desc`:`mode.cool_only_desc_plain`,fits:Fi(`cool_only`,this._devices,t)},{value:`fan_only`,key:`mode.fan_only`,icon:`mdi:fan`,desc:`mode.fan_only_desc`,fits:Fi(`fan_only`,this._devices,t)},{value:`dry`,key:`mode.dry`,icon:`mdi:water-percent`,desc:`mode.dry_desc`,fits:Fi(`dry`,this._devices,t)},{value:`device_auto`,key:`mode.device_auto`,icon:`mdi:auto-mode`,desc:`mode.device_auto_desc`,fits:Fi(`device_auto`,this._devices,t)},{value:`off`,key:`mode.off`,icon:`mdi:power`,desc:`mode.off_desc`,fits:!0}],r=n.find(e=>e.value===this._climateMode)??n[0],i=n.filter(e=>e.fits||e.value===r.value),a=this.climateControlActive?D(this._climateControlEnabled?`detail.control.on`:`detail.control.off`,e):D(`card.control_off_global`,e);return v`<rs-list-card>
      <rs-list-row
        switch
        icon="mdi:power"
        .iconColor=${this._climateControlEnabled&&this.climateControlActive?`var(--primary-color)`:``}
        .heading=${D(`room.climate_control_toggle`,e)}
        .secondary=${a}
        .checked=${this._climateControlEnabled}
        @toggle-changed=${this._onClimateControlToggle}
      ></rs-list-row>
      <div class="mode">
        <div class="mode-label">${D(`room.section.climate_mode`,e)}</div>
        <rs-segmented
          text-wrap
          .label=${D(`room.section.climate_mode`,e)}
          .options=${i.map(t=>({value:t.value,label:D(t.key,e),icon:t.icon}))}
          .value=${this._climateMode}
          @value-changed=${this._onModeChanged}
        ></rs-segmented>
        <div class="mode-desc">
          ${D(r.fits?r.desc:`mode.unsupported`,e)}
        </div>
      </div>
    </rs-list-card>`}_renderSectionCards(){let e=this.hass.language,t=this.config?.live,n=this._devices.length;return v`
      <rs-list-card
        .heading=${D(`room.section.schedule`,e)}
        @edit-click=${this._onScheduleEditClick}
      >
        <rs-schedule-settings
          .hass=${this.hass}
          .rooms=${this.rooms}
          .roomId=${this.area.area_id}
          .schedules=${this._schedules}
          .scheduleSelectorEntity=${this._scheduleSelectorEntity}
          .activeScheduleIndex=${t?.active_schedule_index??-1}
          .comfortHeat=${this._comfortHeat}
          .comfortCool=${this._comfortCool}
          .ecoHeat=${this._ecoHeat}
          .ecoCool=${this._ecoCool}
          .climateMode=${this._climateMode}
          .scheduleTempWarnings=${t?.schedule_temp_warnings??[]}
          .preheatEnabled=${this._preheatEnabled}
          .followDeviceSetpoint=${this._followDeviceSetpoint}
          .deviceOverrideHold=${this._deviceOverrideHoldMinutes}
          .priceShift=${this._priceShift}
          .priceConfigured=${this.priceConfigured}
          .touEnabled=${this.touEnabled}
          .touStore=${this._touStoreEnabled}
          .preheatSides=${this._preheatSides()}
          .scheduleOffAction=${this.scheduleOffAction}
          .presenceAwayAction=${this.presenceAwayAction}
          .presenceActive=${this._presenceActive()}
          .occupancyEco=${this._occupancyEcoEnabled&&this._selectedOccupancySensors.size>0}
          .editing=${!1}
          @preheat-changed=${this._onPreheatChanged}
          @follow-device-setpoint-changed=${this._onFollowDeviceSetpointChanged}
        ></rs-schedule-settings>
      </rs-list-card>

      ${this.touEnabled?v`<rs-list-card
              .heading=${D(`tou.schedule_title`,e)}
              @edit-click=${this._openEdit(`rules`)}
            >
              <rs-tou-rules
                .hass=${this.hass}
                .editing=${!1}
                .scheduleEnabled=${this._touScheduleEnabled}
                .rows=${this._touOverrides}
                .rules=${this.touRules}
                .extraTiers=${this.extraTiers}
                .allRooms=${this.rooms}
                .areaId=${this.area.area_id}
                @tou-setting-changed=${this._onTouSettingChanged}
              ></rs-tou-rules>
            </rs-list-card>`:b}

      <rs-list-card
        .heading=${D(`room.section.devices`,e)}
        .aside=${n?D(n===1?`detail.devices.count_one`:`detail.devices.count`,e,{count:n}):``}
        @edit-click=${this._onDevicesEditClick}
      >
        <rs-device-section
          .hass=${this.hass}
          .area=${this.area}
          .editing=${!1}
          .devices=${this._devices}
          .selectedTempSensor=${this._selectedTempSensor}
          .valveProtectionExclude=${this._valveProtectionExclude}
          .valveProtectionEnabled=${this.valveProtectionEnabled}
          .coilDryEnabledGlobal=${this.coilDryEnabled}
          .coilDryMinutesGlobal=${this.coilDryMinutes}
          .coilDryModeGlobal=${this.coilDryMode}
          .coilDryFanModeGlobal=${this.coilDryFanMode}
          .compressorGroups=${this.compressorGroups}
        ></rs-device-section>
      </rs-list-card>

      ${this._renderSensorsCard()}
      ${this.presenceEnabled||this._selectedPresencePersons.length>0||this._ignorePresence?v`<rs-list-card
              .heading=${D(`room.section.presence`,e)}
              .info=${D(`presence.persons_info`,e)}
              @edit-click=${this._openEdit(`presence`)}
            >
              <rs-presence-section
                .hass=${this.hass}
                .presenceEnabled=${this.presenceEnabled}
                .presencePersons=${this.presencePersons}
                .selectedPresencePersons=${this._selectedPresencePersons}
                .ignorePresence=${this._ignorePresence}
                .awayAction=${this.presenceAwayAction}
                .editing=${!1}
                .language=${e}
              ></rs-presence-section>
            </rs-list-card>`:b}

      <rs-list-card
        .heading=${D(`room.section.covers`,e)}
        @edit-click=${this._openEdit(`covers`)}
      >
        <rs-covers-section
          .hass=${this.hass}
          .area=${this.area}
          .editing=${!1}
          .selectedCovers=${this._selectedCovers}
          .autoEnabled=${this._coversAutoEnabled}
          .forcedReason=${t?.cover_forced_reason??``}
          .coverReason=${t?.cover_reason??``}
          .autoPaused=${this._optimisticCoverResume?!1:t?.cover_auto_paused??!1}
          .overrideUntil=${t?.cover_override_until??null}
          .coverOrientations=${this._coverOrientations}
          .coverMinPositions=${this._coverMinPositions}
          @cover-resume-auto=${this._onCoverResumeAuto}
        ></rs-covers-section>
      </rs-list-card>

      ${this._selectedTempSensor&&this._climateMode!==`cool_only`&&this._devices.some(e=>e.type===`trv`)&&this._devices.some(e=>e.type===`ac`)?v`<rs-list-card
              .heading=${D(`room.section.heat_source`,e)}
              @edit-click=${this._openEdit(`heatSource`)}
            >
              <rs-heat-source-section
                .hass=${this.hass}
                .editing=${!1}
                .enabled=${this._heatSourceOrchestration}
                .primaryDelta=${this._heatSourcePrimaryDelta}
                .outdoorThreshold=${this._heatSourceOutdoorThreshold}
                .acMinOutdoor=${this._heatSourceAcMinOutdoor}
                .priceAware=${this._heatSourcePriceAware}
                .priceConfigured=${this.priceConfigured}
                .outdoorTemp=${this.outdoorTemp}
                .climateMode=${this._climateMode}
              ></rs-heat-source-section>
            </rs-list-card>`:b}

      <rs-list-card
        .heading=${D(`room.section.boundaries`,e)}
        @edit-click=${this._openEdit(`boundaries`)}
      >
        <rs-boundaries-section
          .hass=${this.hass}
          .areaId=${this.area.area_id}
          .editing=${!1}
          .boundaries=${this._boundaries}
        ></rs-boundaries-section>
      </rs-list-card>
    `}_renderSensorsCard(){let e=this.hass.language;return v`<rs-list-card
      .heading=${D(`room.section.sensors`,e)}
      @edit-click=${this._openEdit(`sensors`)}
    >
      <rs-sensor-section
        .hass=${this.hass}
        .area=${this.area}
        .editing=${!1}
        .outdoor=${this._isOutdoor}
        .temperatureSensor=${this._selectedTempSensor}
        .humiditySensor=${this._selectedHumiditySensor}
        .backupTemperatureSensors=${this._backupTempSensors}
        .sensorCalibration=${this._sensorCalibration}
        .sensorCalibrateFrom=${this._sensorCalibrateFrom}
        .sensorAutoCalibrate=${this._sensorAutoCalibrate}
        .sensorFrozenCheck=${this._sensorFrozenCheck}
        .sensorFrozenCheckEnabled=${this.sensorFrozenCheckEnabled}
        .sensorAutoCalibrateEnabled=${this.sensorAutoCalibrateEnabled}
        .backupHumiditySensors=${this._backupHumiditySensors}
        .backupCo2Sensors=${this._backupCo2Sensors}
        .backupVocSensors=${this._backupVocSensors}
        .backupVentilationSensors=${this._backupVentilationSensors}
        .sensorGroups=${this._sensorGroups}
        .occupancySensors=${this._selectedOccupancySensors}
        .occupancyEcoEnabled=${this._occupancyEcoEnabled}
        .occupancyEcoDelay=${this._occupancyEcoDelay}
        .occupancyManualEnabled=${this._occupancyManualEnabled}
        .occupancyManualResumeDelay=${this._occupancyManualResumeDelay}
        .co2Sensor=${this._co2Sensor}
        .co2Threshold=${this._co2Threshold}
        .vocSensor=${this._vocSensor}
        .vocThreshold=${this._vocThreshold}
        .ventilationEntity=${this._ventilationEntity}
        .live=${this.config?.live}
        .windowSensors=${this._selectedWindowSensors}
        .windowOpenDelay=${this._windowOpenDelay}
        .windowCloseDelay=${this._windowCloseDelay}
        .ancillarySources=${this._ancillarySources}
        .heatingSystemType=${Ni(this._devices)}
        .language=${e}
      ></rs-sensor-section>
    </rs-list-card>`}_renderRoomCard(){let e=this.hass.language;return v`<rs-list-card>
      <rs-list-row
        switch
        icon="mdi:tree"
        .heading=${D(`room.outdoor_toggle`,e)}
        .secondary=${D(`room.outdoor_hint`,e)}
        .checked=${this._isOutdoor}
        @toggle-changed=${this._onOutdoorToggle}
      ></rs-list-row>
      ${this.config?v`<rs-list-row
                clickable
                chevron
                icon="mdi:chart-line"
                .heading=${D(`detail.analytics`,e)}
                .secondary=${D(this._isOutdoor?`detail.analytics_sub_outdoor`:`detail.analytics_sub`,e)}
                @row-click=${this._onOpenAnalytics}
              ></rs-list-row>
              <rs-list-row
                clickable
                variant="danger"
                icon="mdi:delete-outline"
                .heading=${D(`detail.delete`,e)}
                .secondary=${D(`detail.delete_sub`,e)}
                @row-click=${this._onDeleteClick}
              ></rs-list-row>`:b}
    </rs-list-card>`}_renderDeleteDialog(){if(!this._confirmDelete)return b;let e=this.hass.language,t=this.config?.display_name||this.area.name;return v`<rs-confirm-dialog
      open
      icon="mdi:delete-outline"
      .heading=${D(`detail.delete_title`,e)}
      .message=${D(`detail.delete_body`,e,{name:t})}
      .confirmLabel=${D(`detail.delete_confirm`,e)}
      .busy=${this._deleting}
      .error=${this._deleteError}
      @cancel=${this._onDeleteCancel}
      @confirm=${this._onDeleteConfirm}
    ></rs-confirm-dialog>`}_renderEditDialog(){if(this._editing===null)return b;let e=this.hass.language;switch(this._editing){case`schedule`:return v`<rs-edit-dialog
          open
          icon="mdi:calendar-clock"
          .heading=${D(`detail.schedule.dialog_schedule`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Na(e)}
          <rs-schedule-settings
            .hass=${this.hass}
            .schedules=${this._schedules}
            .scheduleSelectorEntity=${this._scheduleSelectorEntity}
            .activeScheduleIndex=${this.config?.live?.active_schedule_index??-1}
            .comfortHeat=${this._comfortHeat}
            .comfortCool=${this._comfortCool}
            .ecoHeat=${this._ecoHeat}
            .ecoCool=${this._ecoCool}
            .climateMode=${this._climateMode}
            .scheduleTempWarnings=${this.config?.live?.schedule_temp_warnings??[]}
            .priceShift=${this._priceShift}
            .priceConfigured=${this.priceConfigured}
            .touEnabled=${this.touEnabled}
            .touStore=${this._touStoreEnabled}
            .editing=${!0}
            .roomName=${this._displayName||this.area.name}
            .rooms=${this.rooms}
            .roomId=${this.area.area_id}
            @schedules-changed=${this._onSchedulesChanged}
            @schedule-selector-changed=${this._onScheduleSelectorChanged}
            @open-schedule-editor=${this._onOpenScheduleEditor}
          ></rs-schedule-settings>
        </rs-edit-dialog>`;case`temperatures`:return v`<rs-edit-dialog
          open
          icon="mdi:thermometer"
          .heading=${D(`detail.schedule.dialog_temps`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${ja(e)}
          <rs-target-temps
            .hass=${this.hass}
            .comfortHeat=${this._comfortHeat}
            .comfortCool=${this._comfortCool}
            .ecoHeat=${this._ecoHeat}
            .ecoCool=${this._ecoCool}
            .climateMode=${this._climateMode}
            @comfort-heat-changed=${this._onComfortHeatChanged}
            @comfort-cool-changed=${this._onComfortCoolChanged}
            @eco-heat-changed=${this._onEcoHeatChanged}
            @eco-cool-changed=${this._onEcoCoolChanged}
          ></rs-target-temps>
        </rs-edit-dialog>`;case`price`:return v`<rs-edit-dialog
          open
          icon="mdi:cash-clock"
          .heading=${D(`schedule.price_shift_label`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ma(e)}
          <rs-price-shift
            .hass=${this.hass}
            .priceShift=${this._priceShift}
            .climateMode=${this._climateMode}
            .priceLevel=${this.config?.live?.price_level??null}
            .shiftHeat=${this.config?.live?.price_shift_heat??0}
            .shiftCool=${this.config?.live?.price_shift_cool??0}
            .touEnabled=${this.touEnabled}
            .touStore=${this._touStoreEnabled}
            .globalLimits=${this.touLimits}
            .roomLimits=${this._touRoomLimits()}
            @price-shift-changed=${this._onPriceShiftChanged}
            @tou-store-changed=${this._onTouStoreChanged}
            @tou-limit-changed=${this._onTouLimitChanged}
          ></rs-price-shift>
        </rs-edit-dialog>`;case`rules`:return v`<rs-edit-dialog
          open
          icon="mdi:bolt"
          .heading=${D(`tou.schedule_title`,e)}
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          <rs-tou-rules
            .hass=${this.hass}
            .editing=${!0}
            .scheduleEnabled=${this._touScheduleEnabled}
            .rows=${this._touOverrides}
            .rules=${this.touRules}
            .extraTiers=${this.extraTiers}
            .allRooms=${this.rooms}
            .areaId=${this.area.area_id}
            @tou-setting-changed=${this._onTouSettingChanged}
          ></rs-tou-rules>
        </rs-edit-dialog>`;case`devices`:return v`<rs-edit-dialog
          open
          icon="mdi:power-plug"
          .heading=${D(`room.section.devices`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Pa(e)}
          <rs-device-section
            .hass=${this.hass}
            .area=${this.area}
            .editing=${!0}
            .focusEntity=${this._focusDevice}
            .devices=${this._devices}
            .selectedTempSensor=${this._selectedTempSensor}
            .valveProtectionExclude=${this._valveProtectionExclude}
            .valveProtectionEnabled=${this.valveProtectionEnabled}
            .coilDryEnabledGlobal=${this.coilDryEnabled}
            .coilDryMinutesGlobal=${this.coilDryMinutes}
            .coilDryModeGlobal=${this.coilDryMode}
            .coilDryFanModeGlobal=${this.coilDryFanMode}
            .compressorGroups=${this.compressorGroups}
            @device-changed=${this._onDeviceChanged}
            @compressor-group-changed=${this._onCompressorGroupChanged}
            @valve-protection-exclude-toggle=${this._onValveProtectionExcludeToggle}
          ></rs-device-section>
        </rs-edit-dialog>`;case`sensors`:return v`<rs-edit-dialog
          open
          icon="mdi:thermometer"
          .heading=${D(`room.section.sensors`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Fa(e)}
          <rs-sensor-section
            .hass=${this.hass}
            .area=${this.area}
            .editing=${!0}
            .outdoor=${this._isOutdoor}
            .temperatureSensor=${this._selectedTempSensor}
            .humiditySensor=${this._selectedHumiditySensor}
            .backupTemperatureSensors=${this._backupTempSensors}
            .sensorCalibration=${this._sensorCalibration}
            .sensorCalibrateFrom=${this._sensorCalibrateFrom}
            .sensorAutoCalibrate=${this._sensorAutoCalibrate}
            .sensorFrozenCheck=${this._sensorFrozenCheck}
            .sensorFrozenCheckEnabled=${this.sensorFrozenCheckEnabled}
            .sensorAutoCalibrateEnabled=${this.sensorAutoCalibrateEnabled}
            .backupHumiditySensors=${this._backupHumiditySensors}
            .backupCo2Sensors=${this._backupCo2Sensors}
            .backupVocSensors=${this._backupVocSensors}
            .backupVentilationSensors=${this._backupVentilationSensors}
            .sensorGroups=${this._sensorGroups}
            .occupancySensors=${this._selectedOccupancySensors}
            .occupancyEcoEnabled=${this._occupancyEcoEnabled}
            .occupancyEcoDelay=${this._occupancyEcoDelay}
            .occupancyManualEnabled=${this._occupancyManualEnabled}
            .occupancyManualResumeDelay=${this._occupancyManualResumeDelay}
            .co2Sensor=${this._co2Sensor}
            .co2Threshold=${this._co2Threshold}
            .vocSensor=${this._vocSensor}
            .vocThreshold=${this._vocThreshold}
            .ventilationEntity=${this._ventilationEntity}
            .live=${this.config?.live}
            .windowSensors=${this._selectedWindowSensors}
            .windowOpenDelay=${this._windowOpenDelay}
            .windowCloseDelay=${this._windowCloseDelay}
            .ancillarySources=${this._ancillarySources}
            .heatingSystemType=${Ni(this._devices)}
            .language=${this.hass.language}
            @sensor-changed=${this._onSensorChanged}
          ></rs-sensor-section>
        </rs-edit-dialog>`;case`presence`:return v`<rs-edit-dialog
          open
          icon="mdi:home-account"
          .heading=${D(`room.section.presence`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ia(e)}
          <rs-presence-section
            .hass=${this.hass}
            .presenceEnabled=${this.presenceEnabled}
            .presencePersons=${this.presencePersons}
            .selectedPresencePersons=${this._selectedPresencePersons}
            .ignorePresence=${this._ignorePresence}
            .awayAction=${this.presenceAwayAction}
            .editing=${!0}
            .language=${this.hass.language}
            @presence-persons-changed=${this._onPresencePersonsChanged}
            @ignore-presence-changed=${this._onIgnorePresenceChanged}
          ></rs-presence-section>
        </rs-edit-dialog>`;case`covers`:return v`<rs-edit-dialog
          open
          icon="mdi:blinds-horizontal"
          .heading=${D(`room.section.covers`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${La(e)}
          <rs-covers-section
            @open-schedule-editor=${this._onOpenScheduleEditor}
            .rooms=${this.rooms}
            .hass=${this.hass}
            .area=${this.area}
            .editing=${!0}
            .selectedCovers=${this._selectedCovers}
            .autoEnabled=${this._coversAutoEnabled}
            .deployThreshold=${this._coversDeployThreshold}
            .minPosition=${this._coversMinPosition}
            .overrideMinutes=${this._coversOverrideMinutes}
            .coverSchedules=${this._coverSchedules}
            .coverScheduleSelectorEntity=${this._coverScheduleSelectorEntity}
            .activeCoverScheduleIndex=${this.config?.live?.active_cover_schedule_index??-1}
            .nightClose=${this._coversNightClose}
            .nightPosition=${this._coversNightPosition}
            .snapDeploy=${this._coversSnapDeploy}
            .forcedReason=${this.config?.live?.cover_forced_reason??``}
            .coverReason=${this.config?.live?.cover_reason??``}
            .windowHold=${this._coversWindowHold}
            .hasWindowSensors=${this._selectedWindowSensors.size>0}
            .autoPaused=${this._optimisticCoverResume?!1:this.config?.live?.cover_auto_paused??!1}
            .overrideUntil=${this.config?.live?.cover_override_until??null}
            .coverOrientations=${this._coverOrientations}
            .nightCloseElevation=${this._coversNightCloseElevation}
            .nightCloseOffsetMinutes=${this._coversNightCloseOffsetMinutes}
            .outdoorMinTemp=${this._coversOutdoorMinTemp}
            .coverMinPositions=${this._coverMinPositions}
            @covers-toggle=${this._onCoversToggle}
            @setting-changed=${this._onCoverSettingChanged}
            @cover-resume-auto=${this._onCoverResumeAuto}
          ></rs-covers-section>
        </rs-edit-dialog>`;case`boundaries`:return v`<rs-edit-dialog
          open
          icon="mdi:door-open"
          .heading=${D(`room.section.boundaries`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ra(e)}
          <rs-boundaries-section
            .hass=${this.hass}
            .areaId=${this.area.area_id}
            .editing=${!0}
            .boundaries=${this._boundaries}
            @boundaries-changed=${this._onBoundariesChanged}
          ></rs-boundaries-section>
        </rs-edit-dialog>`;case`heatSource`:return v`<rs-edit-dialog
          open
          icon="mdi:swap-horizontal"
          .heading=${D(`room.section.heat_source`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${za(e)}
          <rs-heat-source-section
            .hass=${this.hass}
            .editing=${!0}
            .enabled=${this._heatSourceOrchestration}
            .primaryDelta=${this._heatSourcePrimaryDelta}
            .outdoorThreshold=${this._heatSourceOutdoorThreshold}
            .acMinOutdoor=${this._heatSourceAcMinOutdoor}
            .priceAware=${this._heatSourcePriceAware}
            .priceConfigured=${this.priceConfigured}
            .outdoorTemp=${this.outdoorTemp}
            .climateMode=${this._climateMode}
            @setting-changed=${this._onHeatSourceSettingChanged}
          ></rs-heat-source-section>
        </rs-edit-dialog>`}}_onModeChanged(e){e.stopPropagation(),this._climateMode=e.detail.value,this._autoSave()}async _onOpenScheduleEditor(e){e.stopPropagation(),this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,await this._doSave()),this._editing=null,this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e.detail.entityId,areaId:this.area.area_id,kind:e.detail.kind??`climate`},bubbles:!0,composed:!0}))}_onSchedulesChanged(e){let t=this._schedules,n=e.detail.value;this._schedules=n,this._autoSave();let r=t.find(e=>!n.some(t=>t.entity_id===e.entity_id));if(r&&n.length<t.length){let e=this.hass.language,n=this.hass.states[r.entity_id]?.attributes?.friendly_name||r.entity_id;$i(this,D(`schedule.removed`,e,{name:n}),e,this._undoAction({schedules:t},()=>this._schedules=t))}}_onScheduleSelectorChanged(e){this._scheduleSelectorEntity=e.detail.value,this._autoSave()}_onComfortHeatChanged(e){this._comfortHeat=e.detail.value,this._comfortCool<this._comfortHeat&&(this._comfortCool=this._comfortHeat),this._autoSave()}_onComfortCoolChanged(e){this._comfortCool=e.detail.value,this._comfortHeat>this._comfortCool&&(this._comfortHeat=this._comfortCool),this._autoSave()}_onEcoHeatChanged(e){this._ecoHeat=e.detail.value,this._ecoCool<this._ecoHeat&&(this._ecoCool=this._ecoHeat),this._autoSave()}_undoAction(e,t){let n=this.area.area_id;return()=>{this.isConnected&&this.area.area_id===n?(t(),this._autoSave()):this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:n,...e}).catch(e=>{console.error(`Undo failed:`,e)})}}_presenceActive(){return this.presenceEnabled&&!this._ignorePresence&&this.presencePersons.length>0}_preheatSides(){if(!this._schedules.length&&!(this._priceShift>0)||this.controlMode!==`rhc`||!this._selectedTempSensor)return``;let e=this._devices.some(e=>e.type===`ac`),t=this._heatSourceOrchestration&&e,n=this._climateMode!==`cool_only`&&(Ni(this._devices)!==`underfloor`||t),r=this._climateMode!==`heat_only`&&e;return n&&r?`both`:n?`heat`:r?`cool`:``}_onPreheatChanged(e){this._preheatEnabled=e.detail.value,this._autoSave()}_onPriceShiftChanged(e){this._priceShift=e.detail.value,this._autoSave()}_onBoundariesChanged(e){this._boundaries=e.detail.boundaries,this._autoSave()}_onTouStoreChanged(e){this._touStoreEnabled=e.detail.value,this._autoSave()}_onTouLimitChanged(e){let{key:t,value:n}=e.detail;t===`tou_heat_min`?this._touHeatMin=n:t===`tou_heat_max`?this._touHeatMax=n:t===`tou_cool_min`?this._touCoolMin=n:t===`tou_cool_max`?this._touCoolMax=n:t===`tou_swing`&&(this._touSwing=n),this._autoSave()}_touRoomLimits(){return{heat_min:this._touHeatMin,heat_max:this._touHeatMax,cool_min:this._touCoolMin,cool_max:this._touCoolMax,swing:this._touSwing}}_onTouSettingChanged(e){let{key:t,value:n}=e.detail;t===`tou_overrides`?this._touOverrides=n:t===`tou_schedule_enabled`&&(this._touScheduleEnabled=n),this._autoSave()}_onFollowDeviceSetpointChanged(e){this._followDeviceSetpoint=e.detail.value,this._autoSave()}_onHoldChanged(e){this._deviceOverrideHoldMinutes=e.detail.value,this._autoSave()}_onEcoCoolChanged(e){this._ecoCool=e.detail.value,this._ecoHeat>this._ecoCool&&(this._ecoHeat=this._ecoCool),this._autoSave()}_onDeviceChanged(e){let t=new Set(this._devices.map(e=>e.entity_id));this._devices=e.detail.devices;let n=new Set(this._devices.map(e=>e.entity_id));for(let e of t)if(!n.has(e)&&this._valveProtectionExclude.has(e)){let t=new Set(this._valveProtectionExclude);t.delete(e),this._valveProtectionExclude=t}for(let e of this._devices)if(e.type!==`trv`&&this._valveProtectionExclude.has(e.entity_id)){let t=new Set(this._valveProtectionExclude);t.delete(e.entity_id),this._valveProtectionExclude=t}this._autoSave()}_onCompressorGroupChanged(e){this.compressorGroups=e.detail.compressorGroups,z(this,`saving`),(async()=>{try{await this.hass.callWS({type:`thermalaccountant/settings/save`,compressor_groups:this.compressorGroups}),z(this,`saved`)}catch(e){let t=this.hass.language;this._error=B(e,D(`room.error_save_fallback`,t),t),z(this,`error`)}})()}_onSensorChanged(e){let{key:t,value:n}=e.detail;t===`temperature_sensor`?this._selectedTempSensor=n:t===`humidity_sensor`?this._selectedHumiditySensor=n:t===`occupancy_sensors`?this._selectedOccupancySensors=new Set(n):t===`occupancy_eco_enabled`?this._occupancyEcoEnabled=n:t===`occupancy_eco_delay`?this._occupancyEcoDelay=n:t===`occupancy_manual_enabled`?this._occupancyManualEnabled=n:t===`occupancy_manual_resume_delay`?this._occupancyManualResumeDelay=n:t===`co2_sensor`?this._co2Sensor=n:t===`co2_threshold`?this._co2Threshold=n:t===`voc_sensor`?this._vocSensor=n:t===`voc_threshold`?this._vocThreshold=n:t===`backup_temperature_sensors`?this._backupTempSensors=n:t===`sensor_calibration`?this._sensorCalibration=n:t===`sensor_calibrate_from`?this._sensorCalibrateFrom=n:t===`sensor_auto_calibrate`?this._sensorAutoCalibrate=n:t===`sensor_frozen_check`?this._sensorFrozenCheck=n:t===`backup_humidity_sensors`?this._backupHumiditySensors=n:t===`backup_co2_sensors`?this._backupCo2Sensors=n:t===`backup_voc_sensors`?this._backupVocSensors=n:t===`backup_ventilation_sensors`?this._backupVentilationSensors=n:t===`sensor_groups`?this._sensorGroups=n:t===`ventilation_entity`?this._ventilationEntity=n:t===`window_sensors`?this._selectedWindowSensors=new Set(n):t===`ancillary_sources`?this._ancillarySources=n:t===`window_open_delay`?this._windowOpenDelay=n:t===`window_close_delay`&&(this._windowCloseDelay=n),this._autoSave()}_onValveProtectionExcludeToggle(e){let{entityId:t,excluded:n}=e.detail,r=new Set(this._valveProtectionExclude);n?r.add(t):r.delete(t),this._valveProtectionExclude=r,this._autoSave()}_onPresencePersonsChanged(e){this._selectedPresencePersons=e.detail,this._autoSave()}_onIgnorePresenceChanged(e){this._ignorePresence=e.detail,this._autoSave()}_onCoversToggle(e){let{entityId:t,checked:n}=e.detail,r=new Set(this._selectedCovers);if(n)r.add(t);else{if(r.delete(t),t in this._coverOrientations){let e={...this._coverOrientations};delete e[t],this._coverOrientations=e}if(t in this._coverMinPositions){let e={...this._coverMinPositions};delete e[t],this._coverMinPositions=e}}this._selectedCovers=r,this._autoSave()}_onCoverSchedules(e){let t=this._coverSchedules;this._coverSchedules=e;let n=t.find(t=>!e.some(e=>e.entity_id===t.entity_id));if(!n||e.length>=t.length)return;let r=this.hass.language,i=this.hass.states[n.entity_id]?.attributes?.friendly_name||n.entity_id;$i(this,D(`covers.schedule_removed`,r,{name:i}),r,this._undoAction({cover_schedules:t},()=>this._coverSchedules=t))}_onCoverSettingChanged(e){let{key:t,value:n}=e.detail;e.stopPropagation(),t===`covers_auto_enabled`?this._coversAutoEnabled=n:t===`covers_deploy_threshold`?this._coversDeployThreshold=n:t===`covers_min_position`?this._coversMinPosition=n:t===`covers_override_minutes`?this._coversOverrideMinutes=n:t===`cover_schedules`?this._onCoverSchedules(n):t===`cover_schedule_selector_entity`?this._coverScheduleSelectorEntity=n:t===`covers_night_close`?this._coversNightClose=n:t===`covers_night_position`?this._coversNightPosition=n:t===`covers_snap_deploy`?this._coversSnapDeploy=n:t===`covers_window_hold`?this._coversWindowHold=n:t===`cover_orientations`?this._coverOrientations=n:t===`covers_night_close_elevation`?this._coversNightCloseElevation=n:t===`covers_night_close_offset_minutes`?this._coversNightCloseOffsetMinutes=n:t===`covers_outdoor_min_temp`?this._coversOutdoorMinTemp=n:t===`cover_min_positions`&&(this._coverMinPositions=n),this._autoSave()}async _onCoverResumeAuto(){this._optimisticCoverResume=!0;try{await this.hass.callWS({type:`thermalaccountant/covers/clear_override`,area_id:this.area.area_id})}catch(e){this._optimisticCoverResume=!1;let t=this.hass.language;this._error=B(e,D(`room.error_save_fallback`,t),t)}}_onHeatSourceSettingChanged(e){let{key:t,value:n}=e.detail;e.stopPropagation(),t===`heat_source_orchestration`?this._heatSourceOrchestration=n:t===`heat_source_primary_delta`?this._heatSourcePrimaryDelta=n:t===`heat_source_outdoor_threshold`?this._heatSourceOutdoorThreshold=n:t===`heat_source_ac_min_outdoor`?this._heatSourceAcMinOutdoor=n:t===`heat_source_price_aware`&&(this._heatSourcePriceAware=n),this._autoSave()}_onClimateControlToggle(e){this._climateControlEnabled=e.detail,this._autoSave()}_onOutdoorToggle(e){this._isOutdoor=e.detail,this._autoSave()}_onDisplayNameChanged(e){this._displayName=e.detail.value,this._autoSave()}_autoSave(){this._dirty=!0,this._saveDebounce&&clearTimeout(this._saveDebounce),this._saveDebounce=setTimeout(()=>{this._saveDebounce=void 0,this._doSave()},500)}_flushSave(e){this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,this._doSave(e))}async _doSave(e=this.area.area_id){z(this,`saving`),this._error=``;try{let t=this._localFields(),n=this._stored,r=n?Object.fromEntries(Object.entries(t).filter(([e,t])=>!Ua(t,n[e]))):t;if(await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e,...r}),this._storedArea===e){this._stored={...this._stored??{},...r};let e=Date.now();for(let[t,n]of Object.entries(r))this._unconfirmed.set(t,{value:n,at:e})}this._dirty=!1,z(this,`saved`),this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}catch(e){let t=this.hass.language;this._error=B(e,D(`room.error_save_fallback`,t),t),z(this,`error`)}}};I([w({attribute:!1})],K.prototype,`area`,void 0),I([w({attribute:!1})],K.prototype,`config`,void 0),I([w({attribute:!1})],K.prototype,`rooms`,void 0),I([w({attribute:!1})],K.prototype,`zoneTemps`,void 0),I([w({attribute:!1})],K.prototype,`hass`,void 0),I([w({type:Boolean})],K.prototype,`presenceEnabled`,void 0),I([w({type:Boolean})],K.prototype,`priceConfigured`,void 0),I([w({type:Boolean})],K.prototype,`touEnabled`,void 0),I([w({type:Array})],K.prototype,`touRules`,void 0),I([w({type:Array})],K.prototype,`compressorGroups`,void 0),I([w({attribute:!1})],K.prototype,`touLimits`,void 0),I([w({type:Array})],K.prototype,`extraTiers`,void 0),I([w({attribute:!1})],K.prototype,`presencePersons`,void 0),I([w({type:Boolean})],K.prototype,`climateControlActive`,void 0),I([w({type:Boolean})],K.prototype,`sensorFrozenCheckEnabled`,void 0),I([w({type:Boolean})],K.prototype,`sensorAutoCalibrateEnabled`,void 0),I([w({type:String})],K.prototype,`scheduleOffAction`,void 0),I([w({type:String})],K.prototype,`presenceAwayAction`,void 0),I([w({type:Boolean})],K.prototype,`valveProtectionEnabled`,void 0),I([w({type:String})],K.prototype,`controlMode`,void 0),I([w({type:Boolean})],K.prototype,`coilDryEnabled`,void 0),I([w({type:Number})],K.prototype,`coilDryMinutes`,void 0),I([w({type:String})],K.prototype,`coilDryMode`,void 0),I([w({type:String})],K.prototype,`coilDryFanMode`,void 0),I([w({attribute:!1})],K.prototype,`outdoorTemp`,void 0),I([w({type:Boolean})],K.prototype,`vacationActive`,void 0),I([w({attribute:!1})],K.prototype,`vacationUntil`,void 0),I([T()],K.prototype,`_devices`,void 0),I([T()],K.prototype,`_selectedTempSensor`,void 0),I([T()],K.prototype,`_selectedHumiditySensor`,void 0),I([T()],K.prototype,`_selectedOccupancySensors`,void 0),I([T()],K.prototype,`_occupancyEcoEnabled`,void 0),I([T()],K.prototype,`_preheatEnabled`,void 0),I([T()],K.prototype,`_followDeviceSetpoint`,void 0),I([T()],K.prototype,`_deviceOverrideHoldMinutes`,void 0),I([T()],K.prototype,`_priceShift`,void 0),I([T()],K.prototype,`_touStoreEnabled`,void 0),I([T()],K.prototype,`_touOverrides`,void 0),I([T()],K.prototype,`_touScheduleEnabled`,void 0),I([T()],K.prototype,`_touHeatMin`,void 0),I([T()],K.prototype,`_touHeatMax`,void 0),I([T()],K.prototype,`_touCoolMin`,void 0),I([T()],K.prototype,`_touCoolMax`,void 0),I([T()],K.prototype,`_touSwing`,void 0),I([T()],K.prototype,`_heatSourcePriceAware`,void 0),I([T()],K.prototype,`_occupancyEcoDelay`,void 0),I([T()],K.prototype,`_occupancyManualEnabled`,void 0),I([T()],K.prototype,`_occupancyManualResumeDelay`,void 0),I([T()],K.prototype,`_co2Sensor`,void 0),I([T()],K.prototype,`_backupTempSensors`,void 0),I([T()],K.prototype,`_sensorCalibration`,void 0),I([T()],K.prototype,`_sensorCalibrateFrom`,void 0),I([T()],K.prototype,`_sensorAutoCalibrate`,void 0),I([T()],K.prototype,`_sensorFrozenCheck`,void 0),I([T()],K.prototype,`_backupHumiditySensors`,void 0),I([T()],K.prototype,`_backupCo2Sensors`,void 0),I([T()],K.prototype,`_backupVocSensors`,void 0),I([T()],K.prototype,`_backupVentilationSensors`,void 0),I([T()],K.prototype,`_sensorGroups`,void 0),I([T()],K.prototype,`_co2Threshold`,void 0),I([T()],K.prototype,`_vocSensor`,void 0),I([T()],K.prototype,`_vocThreshold`,void 0),I([T()],K.prototype,`_ventilationEntity`,void 0),I([T()],K.prototype,`_selectedWindowSensors`,void 0),I([T()],K.prototype,`_windowOpenDelay`,void 0),I([T()],K.prototype,`_windowCloseDelay`,void 0),I([T()],K.prototype,`_ancillarySources`,void 0),I([T()],K.prototype,`_boundaries`,void 0),I([T()],K.prototype,`_climateMode`,void 0),I([T()],K.prototype,`_schedules`,void 0),I([T()],K.prototype,`_scheduleSelectorEntity`,void 0),I([T()],K.prototype,`_comfortHeat`,void 0),I([T()],K.prototype,`_comfortCool`,void 0),I([T()],K.prototype,`_ecoHeat`,void 0),I([T()],K.prototype,`_ecoCool`,void 0),I([T()],K.prototype,`_error`,void 0),I([T()],K.prototype,`_dirty`,void 0),I([T()],K.prototype,`_editing`,void 0),I([T()],K.prototype,`_selectedPresencePersons`,void 0),I([T()],K.prototype,`_displayName`,void 0),I([T()],K.prototype,`_selectedCovers`,void 0),I([T()],K.prototype,`_coversAutoEnabled`,void 0),I([T()],K.prototype,`_coversDeployThreshold`,void 0),I([T()],K.prototype,`_coversMinPosition`,void 0),I([T()],K.prototype,`_coversOverrideMinutes`,void 0),I([T()],K.prototype,`_coverSchedules`,void 0),I([T()],K.prototype,`_coverScheduleSelectorEntity`,void 0),I([T()],K.prototype,`_coversNightClose`,void 0),I([T()],K.prototype,`_coversNightPosition`,void 0),I([T()],K.prototype,`_coversSnapDeploy`,void 0),I([T()],K.prototype,`_coversWindowHold`,void 0),I([T()],K.prototype,`_coverOrientations`,void 0),I([T()],K.prototype,`_coversNightCloseElevation`,void 0),I([T()],K.prototype,`_coversNightCloseOffsetMinutes`,void 0),I([T()],K.prototype,`_coversOutdoorMinTemp`,void 0),I([T()],K.prototype,`_coverMinPositions`,void 0),I([T()],K.prototype,`_ignorePresence`,void 0),I([T()],K.prototype,`_isOutdoor`,void 0),I([T()],K.prototype,`_valveProtectionExclude`,void 0),I([T()],K.prototype,`_climateControlEnabled`,void 0),I([T()],K.prototype,`_heatSourceOrchestration`,void 0),I([T()],K.prototype,`_heatSourcePrimaryDelta`,void 0),I([T()],K.prototype,`_heatSourceOutdoorThreshold`,void 0),I([T()],K.prototype,`_heatSourceAcMinOutdoor`,void 0),I([T()],K.prototype,`_optimisticCoverResume`,void 0),I([T()],K.prototype,`_override`,void 0),I([T()],K.prototype,`_focusDevice`,void 0),I([T()],K.prototype,`_confirmDelete`,void 0),I([T()],K.prototype,`_deleting`,void 0),I([T()],K.prototype,`_deleteError`,void 0),K=I([C(`rs-room-detail`)],K);var Ga=n({HaRadioPolyfill:()=>Ka}),Ka,qa=t((()=>{S(),E(),L(),Ka=class extends x{constructor(...e){super(...e),this.checked=!1,this.disabled=!1,this.name=``,this.value=``}static{this.shadowRootOptions={mode:`open`,delegatesFocus:!0}}static{this.styles=l`
    :host {
      display: inline-flex;
      align-items: center;
    }
    input {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: var(--primary-color, #03a9f4);
      cursor: pointer;
    }
    input:disabled {
      cursor: default;
      opacity: 0.5;
    }
  `}render(){return v`
      <input
        type="radio"
        .checked=${this.checked}
        .value=${this.value}
        name=${this.name||void 0}
        ?disabled=${this.disabled}
        @change=${this._onChange}
      />
    `}_onChange(e){this.checked=e.target.checked,this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}},I([w({type:Boolean,reflect:!0})],Ka.prototype,`checked`,void 0),I([w({type:Boolean,reflect:!0})],Ka.prototype,`disabled`,void 0),I([w({type:String})],Ka.prototype,`name`,void 0),I([w({type:String})],Ka.prototype,`value`,void 0)})),Ja=n({HaTextfieldPolyfill:()=>Ya}),Ya,Xa=t((()=>{S(),E(),L(),Ya=class extends x{constructor(...e){super(...e),this.value=``,this.type=`text`,this.label=``,this.placeholder=``,this.suffix=``,this.prefix=``,this.helper=``,this.disabled=!1,this.required=!1,this.readOnly=!1,this.min=``,this.max=``,this.step=null,this.name=``,this.inputMode=``}static{this.shadowRootOptions={mode:`open`,delegatesFocus:!0}}static{this.styles=l`
    :host {
      display: inline-flex;
      flex-direction: column;
      outline: none;
      width: 100%;
    }
    ha-input {
      --ha-input-padding-bottom: 0;
      width: 100%;
    }
    .prefix,
    .suffix {
      color: var(--secondary-text-color);
    }
  `}render(){return v`
      <ha-input
        .type=${this.type}
        .value=${this.value||``}
        .label=${this.label}
        .placeholder=${this.placeholder}
        .disabled=${this.disabled}
        .required=${this.required}
        .readonly=${this.readOnly}
        .min=${this.min===``?void 0:this.min}
        .max=${this.max===``?void 0:this.max}
        .step=${this.step??void 0}
        .name=${this.name||void 0}
        .inputmode=${this.inputMode||void 0}
        .hint=${this.helper}
        .withoutSpinButtons=${this.type===`number`}
        @input=${this._sync}
        @change=${this._sync}
      >
        ${this.prefix?v`<span class="prefix" slot="start">${this.prefix}</span>`:b}
        ${this.suffix?v`<span class="suffix" slot="end">${this.suffix}</span>`:b}
      </ha-input>
    `}_sync(){this.value=this._haInput?.value??``}},I([w({type:String})],Ya.prototype,`value`,void 0),I([w({type:String})],Ya.prototype,`type`,void 0),I([w({type:String})],Ya.prototype,`label`,void 0),I([w({type:String})],Ya.prototype,`placeholder`,void 0),I([w({type:String})],Ya.prototype,`suffix`,void 0),I([w({type:String})],Ya.prototype,`prefix`,void 0),I([w({type:String})],Ya.prototype,`helper`,void 0),I([w({type:Boolean})],Ya.prototype,`disabled`,void 0),I([w({type:Boolean})],Ya.prototype,`required`,void 0),I([w({type:Boolean,reflect:!0,attribute:`readonly`})],Ya.prototype,`readOnly`,void 0),I([w()],Ya.prototype,`min`,void 0),I([w()],Ya.prototype,`max`,void 0),I([w()],Ya.prototype,`step`,void 0),I([w({type:String})],Ya.prototype,`name`,void 0),I([w({type:String,attribute:`inputmode`})],Ya.prototype,`inputMode`,void 0),I([lt(`ha-input`)],Ya.prototype,`_haInput`,void 0)})),Za=async()=>{if(!customElements.get(`ha-radio`))try{let{HaRadioPolyfill:e}=await Promise.resolve().then(()=>(qa(),Ga));customElements.get(`ha-radio`)||customElements.define(`ha-radio`,e)}catch(e){console.warn(`ThermalAccountant: ha-radio polyfill failed to load`,e)}if(!customElements.get(`ha-textfield`))try{let{HaTextfieldPolyfill:e}=await Promise.resolve().then(()=>(Xa(),Ja));customElements.get(`ha-textfield`)||customElements.define(`ha-textfield`,e)}catch(e){console.warn(`ThermalAccountant: ha-textfield polyfill failed to load`,e)}if(customElements.get(`ha-entity-picker`)||await eo(),await customElements.whenDefined(`ha-card`),!customElements.get(`ha-date-range-picker`))try{await $a(`history`),await Qa(`ha-date-range-picker`,5e3)}catch{}if(!customElements.get(`ha-date-range-picker`))try{await(await window.loadCardHelpers()).createCardElement({type:`energy-date-selection`,entities:[]}),await Qa(`ha-date-range-picker`,5e3)}catch{}if(!customElements.get(`ha-chart-base`))try{await(await window.loadCardHelpers()).createCardElement({type:`statistics-graph`,entities:[]}),await Qa(`ha-chart-base`,5e3)}catch{}},Qa=(e,t)=>Promise.race([customElements.whenDefined(e),new Promise((e,n)=>setTimeout(n,t))]),$a=async e=>{await customElements.whenDefined(`partial-panel-resolver`);let t=document.createElement(`partial-panel-resolver`);t.hass={panels:[{url_path:`tmp`,component_name:e}]},t._updateRoutes(),await t.routerOptions.routes.tmp.load()},eo=async()=>{if(customElements.get(`ha-selector`)||(await $a(`config`),await customElements.whenDefined(`ha-panel-config`),await document.createElement(`ha-panel-config`).routerOptions.routes.automation.load()),!customElements.get(`ha-entity-picker`))try{await(await(await window.loadCardHelpers()).createCardElement({type:`entities`,entities:[]})).constructor.getConfigElement()}catch{}if(!customElements.get(`ha-entity-picker`))try{await Promise.race([customElements.whenDefined(`ha-selector`),new Promise((e,t)=>setTimeout(()=>t(Error(`timeout`)),1e4))]);let e=document.querySelector(`home-assistant`)?.hass,t=document.createElement(`div`);t.style.cssText=`position:fixed;left:-9999px;opacity:0;pointer-events:none`,document.body.appendChild(t);try{let n=document.createElement(`ha-selector`);n.hass=e,n.selector={entity:{}},t.appendChild(n),await Promise.race([customElements.whenDefined(`ha-entity-picker`),new Promise(e=>setTimeout(e,5e3))])}finally{t.remove()}}catch{}};function to(e,t,n){if(!e?.areas)return[];let r=Object.values(e.areas).map(n=>{let r=It(n.area_id,e.entities,e.devices).filter(e=>!e.entity_id.substring(e.entity_id.indexOf(`.`)+1).startsWith(`thermalaccountant_`));return{area:n,config:t[n.area_id]??null,climateEntityCount:r.filter(e=>e.entity_id.startsWith(`climate.`)).length,tempSensorCount:r.filter(t=>t.entity_id.startsWith(`sensor.`)&&e.states[t.entity_id]?.attributes?.device_class===`temperature`).length}}),i=new Map(n.map((e,t)=>[e,t]));return r.sort((e,t)=>{let n=i.get(e.area.area_id),r=i.get(t.area.area_id);if(n!==void 0&&r!==void 0)return n-r;if(n!==void 0)return-1;if(r!==void 0)return 1;let a=e.config?2:+(e.climateEntityCount>0),o=t.config?2:+(t.climateEntityCount>0);if(a!==o)return o-a;let s=e=>e.config?.display_name||e.area.name;return s(e).localeCompare(s(t))}),r}function no(e){return!!e.floors&&Object.keys(e.floors).length>0}function ro(e,t,n){if(!n||!no(t))return[{key:``,name:``,items:e}];let r=t.floors,i=t.language,a=new Map;for(let t of e){let e=t.area.floor_id??null;a.has(e)||a.set(e,[]),a.get(e).push(t)}return[...a.keys()].sort((e,t)=>{if(e===null)return 1;if(t===null)return-1;let n=r[e],i=r[t];return n?.level!=null&&i?.level!=null?i.level-n.level:n?.level==null?i?.level==null?(n?.name??``).localeCompare(i?.name??``):1:-1}).map(e=>({key:e,name:e===null?D(`panel.floor_other`,i):r[e]?.name??D(`panel.floor_other`,i),items:a.get(e)}))}function io(e,t,n){return e.flatMap(e=>e.key===t?[...n]:e.items.map(e=>e.area.area_id))}var ao=[{label:`settings.group.attention`,categories:[{id:`orphans`,icon:`mdi:home-remove-outline`,title:`settings.orphans_title`,intro:`settings.intro.orphans`}]},{label:`settings.group.operation`,categories:[{id:`general`,icon:`mdi:power`,title:`settings.general_title`,intro:`settings.intro.general`},{id:`vacation`,icon:`mdi:airplane`,title:`vacation.title`,intro:`settings.intro.vacation`},{id:`presence`,icon:`mdi:home-account`,title:`presence.title`,intro:`settings.intro.presence`}]},{label:`settings.group.control`,categories:[{id:`control`,icon:`mdi:tune-variant`,title:`settings.control_title`,intro:`settings.intro.control`},{id:`sensors`,icon:`mdi:thermometer`,title:`settings.sensors_title`,intro:`settings.intro.sensors`},{id:`price`,icon:`mdi:cash-clock`,title:`settings.tou_title`,intro:`settings.intro.tou`},{id:`learning`,icon:`mdi:brain`,title:`settings.learning_title`,intro:`settings.intro.learning`},{id:`model`,icon:`mdi:speedometer-medium`,title:`settings.model_title`,intro:`settings.intro.model`}]},{label:`settings.group.protection`,categories:[{id:`mold`,icon:`mdi:water-alert`,title:`mold.title`,intro:`settings.intro.mold`},{id:`valve`,icon:`mdi:shield-refresh`,title:`valve_protection.title`,intro:`settings.intro.valve`},{id:`compressor`,icon:`mdi:heat-pump-outline`,title:`compressor.title`,intro:`settings.intro.compressor`},{id:`coil_dry`,icon:`mdi:air-filter`,title:`coil_dry.title`,intro:`settings.intro.coil_dry`}]},{label:`settings.group.more`,categories:[{id:`notifications`,icon:`mdi:bell-outline`,title:`notifications.title`,intro:`settings.intro.notifications`},{id:`reset`,icon:`mdi:restart`,title:`settings.reset_title`,intro:`settings.intro.reset`}]}],oo=new Map(ao.flatMap(e=>e.categories).map(e=>[e.id,e])),so=`general`;function co(e){return oo.get(e)}function lo(e,t,n){return oo.has(e)&&(e!==`orphans`||t)?e:n?so:``}S(),E(),L();var uo=class extends x{constructor(...e){super(...e),this.label=``,this.hint=``}static{this.styles=l`
    :host {
      display: inline-block;
    }

    .badge {
      font-size: 10px;
      font-weight: 600;
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 12%, transparent);
      padding: 2px 6px;
      border-radius: 4px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      cursor: default;
    }

    button.badge {
      border: none;
      font-family: inherit;
      line-height: inherit;
      cursor: help;
    }

    button.badge:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 1px;
    }
  `}render(){return this.hint?v`<rs-tooltip .text=${this.hint}>
      <button type="button" class="badge" aria-label=${`${this.label}: ${this.hint}`}>
        ${this.label}
      </button>
    </rs-tooltip>`:v`<span class="badge">${this.label}</span>`}};I([w({type:String})],uo.prototype,`label`,void 0),I([w({type:String})],uo.prototype,`hint`,void 0),uo=I([C(`rs-badge`)],uo),S();var q=class extends x{_fire(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}static{this.settingsBaseStyles=[F,l`
      :host {
        display: block;
        /* layout follows the panel's own width, not the viewport (list beside it on wide screens) */
        container-type: inline-size;
      }

      /* Round HA's MDC-based inputs to match the rest of the design */
      ha-textfield,
      ha-select,
      ha-entity-picker,
      ha-combo-box {
        --mdc-shape-small: 8px;
        --mdc-shape-medium: 8px;
        --md-filled-text-field-container-shape: 8px;
        --md-outlined-text-field-container-shape: 8px;
        display: block;
        border-radius: 8px;
        overflow: hidden;
        isolation: isolate;
        clip-path: inset(0 round 8px);
      }

      ha-entity-picker {
        clip-path: inset(0 round 8px 8px 4px 4px);
      }

      .settings-section {
        padding: var(--rs-space-4) 0;
        border-top: 1px solid var(--divider-color);
      }
      .settings-section:first-child,
      .settings-section.first {
        border-top: none;
        padding-top: 0;
      }

      /* rows run to the card edge like in Home Assistant's settings, text stays aligned */
      rs-list-row {
        margin-inline: calc(-1 * var(--rs-settings-inline, 0px));
        --rs-list-row-padding: var(--rs-settings-inline, 16px);
      }

      .section-title {
        margin: 0 0 var(--rs-space-2);
        font-size: 13px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }

      .field-label {
        display: block;
        margin-bottom: var(--rs-space-2);
        font-size: var(--rs-font-md);
        color: var(--primary-text-color);
      }

      .note {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
        color: var(--secondary-text-color);
      }

      .stack {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
      }

      .threshold-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-4);
      }
      .threshold-field {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .threshold-field ha-textfield {
        width: 100%;
      }
      .field-hint {
        display: block;
        margin-top: var(--rs-space-1);
        color: var(--secondary-text-color);
        font-size: var(--rs-font-sm);
        line-height: 1.4;
      }

      @container (max-width: 520px) {
        .threshold-grid {
          grid-template-columns: 1fr;
        }
      }
    `]}};S(),E(),L();var fo=class extends q{constructor(...e){super(...e),this.groupByFloor=!1,this.climateControlActive=!0}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.climate_control_active`,e)}
          .secondary=${D(`settings.climate_control_hint`,e)}
          .checked=${this.climateControlActive}
          @toggle-changed=${e=>this._fire(`climateControlActive`,e.detail)}
        ></rs-list-row>
      </div>
      ${no(this.hass)?v`<div class="settings-section">
              <rs-list-row
                switch
                wrap
                .heading=${D(`settings.group_by_floor`,e)}
                .checked=${this.groupByFloor}
                @toggle-changed=${e=>this._fire(`groupByFloor`,e.detail)}
              ></rs-list-row>
            </div>`:b}
    `}static{this.styles=[q.settingsBaseStyles]}};I([w({attribute:!1})],fo.prototype,`hass`,void 0),I([w({type:Boolean})],fo.prototype,`groupByFloor`,void 0),I([w({type:Boolean})],fo.prototype,`climateControlActive`,void 0),fo=I([C(`rs-settings-general`)],fo),S(),E(),L();var po=class extends q{constructor(...e){super(...e),this.outdoorTempSensor=``,this.outdoorHumiditySensor=``,this.weatherEntity=``,this.weatherSplitEnabled=!1,this.forecastTempEntity=``,this.forecastCloudEntity=``,this.forecastHumidityEntity=``,this.forecastPrecipitationEntity=``,this.currentCloudSensor=``,this.currentWindSensor=``,this.forecastWindEntity=``,this.outdoorUnavailableNotify=!0,this.sensorStaleMinutes=180,this.tempReadoutWindowMin=5,this.sensorFrozenCheckEnabled=!1,this.sensorFrozenMinutes=30,this.sensorAutoCalibrateEnabled=!0,this._filterTemperature=e=>e.attributes?.device_class===`temperature`,this._filterHumidity=e=>e.attributes?.device_class===`humidity`,this._filterWeatherOrTempSensor=e=>e.entity_id.startsWith(`weather.`)||e.attributes?.device_class===`temperature`,this._filterWeatherOrSensor=e=>e.entity_id.startsWith(`weather.`)||e.entity_id.startsWith(`sensor.`)}_getSensorValue(e){let t=this.hass.states[e];if(!t||t.state===`unavailable`||t.state===`unknown`)return null;let n=parseFloat(t.state);return isNaN(n)?null:Math.round(n*10)/10}render(){let e=this.hass.language,t=this.outdoorTempSensor?this._getSensorValue(this.outdoorTempSensor):null,n=this.outdoorHumiditySensor?this._getSensorValue(this.outdoorHumiditySensor):null;return v`
      <div class="settings-section first">
        <div class="sensor-grid">
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorTempSensor}
              .includeDomains=${[`sensor`]}
              .entityFilter=${this._filterTemperature}
              .label=${D(`settings.outdoor_sensor_label`,e)}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.outdoorTempSensor&&this._fire(`outdoorTempSensor`,t)}}
            ></ha-entity-picker>
            ${t===null?this.outdoorTempSensor?v`<div class="current-value muted">
                      ${D(`settings.outdoor_waiting`,e)}
                    </div>`:b:v`<div class="current-value">
                    ${D(`settings.outdoor_current`,e,{temp:`${k(t,1)}\u00a0${j(this.hass)}`})}
                  </div>`}
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorHumiditySensor}
              .includeDomains=${[`sensor`]}
              .entityFilter=${this._filterHumidity}
              .label=${D(`settings.outdoor_humidity_label`,e)}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.outdoorHumiditySensor&&this._fire(`outdoorHumiditySensor`,t)}}
            ></ha-entity-picker>
            ${n===null?this.outdoorHumiditySensor?v`<div class="current-value muted">
                      ${D(`settings.outdoor_waiting`,e)}
                    </div>`:b:v`<div class="current-value">
                    ${D(`settings.outdoor_humidity_current`,e,{value:A(n)})}
                  </div>`}
          </div>
        </div>
      </div>

      <div class="settings-section">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this.weatherEntity}
          .includeDomains=${[`weather`]}
          .label=${D(`settings.weather_entity`,e)}
          allow-custom-entity
          @value-changed=${e=>{let t=e.detail?.value??``;t!==this.weatherEntity&&this._fire(`weatherEntity`,t)}}
        ></ha-entity-picker>
        <span class="field-hint">${D(`settings.weather_entity_hint`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.weather_split_toggle`,e)}
          .secondary=${D(`settings.weather_split_toggle_hint`,e)}
          .checked=${this.weatherSplitEnabled}
          @toggle-changed=${e=>this._fire(`weatherSplitEnabled`,e.detail)}
        ></rs-list-row>
        <div class="sensor-grid split-grid">
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastTempEntity}
              .includeDomains=${[`weather`,`sensor`]}
              .entityFilter=${this._filterWeatherOrTempSensor}
              .label=${D(`settings.forecast_temp_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastTempEntity&&this._fire(`forecastTempEntity`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.currentCloudSensor}
              .includeDomains=${[`sensor`]}
              .label=${D(`settings.current_cloud_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.currentCloudSensor&&this._fire(`currentCloudSensor`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastCloudEntity}
              .includeDomains=${[`weather`,`sensor`]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${D(`settings.forecast_cloud_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastCloudEntity&&this._fire(`forecastCloudEntity`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastHumidityEntity}
              .includeDomains=${[`weather`,`sensor`]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${D(`settings.forecast_humidity_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastHumidityEntity&&this._fire(`forecastHumidityEntity`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastPrecipitationEntity}
              .includeDomains=${[`weather`,`sensor`]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${D(`settings.forecast_precipitation_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastPrecipitationEntity&&this._fire(`forecastPrecipitationEntity`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.currentWindSensor}
              .includeDomains=${[`sensor`]}
              .label=${D(`settings.current_wind_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.currentWindSensor&&this._fire(`currentWindSensor`,t)}}
            ></ha-entity-picker>
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.forecastWindEntity}
              .includeDomains=${[`weather`,`sensor`]}
              .entityFilter=${this._filterWeatherOrSensor}
              .label=${D(`settings.forecast_wind_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastWindEntity&&this._fire(`forecastWindEntity`,t)}}
            ></ha-entity-picker>
          </div>
        </div>
        <span class="field-hint">${D(`settings.weather_split_source_hint`,e)}</span>
        <span class="field-hint">${D(`settings.weather_split_wind_note`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.outdoor_unavailable_notify`,e)}
          .secondary=${D(`settings.outdoor_unavailable_notify_hint`,e)}
          .checked=${this.outdoorUnavailableNotify}
          @toggle-changed=${e=>this._fire(`outdoorUnavailableNotify`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section first">
        <rs-number-field
          .label=${D(`settings.sensor_stale_label`,e)}
          .info=${D(`settings.sensor_stale_info`,e)}
          suffix="min"
          .min=${10}
          .max=${1440}
          .step=${10}
          .value=${this.sensorStaleMinutes}
          @value-changed=${e=>this._fire(`sensorStaleMinutes`,e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${D(`settings.sensor_stale_hint`,e)}</span>
        <rs-number-field
          .label=${D(`settings.temp_readout_avg_label`,e)}
          .info=${D(`settings.temp_readout_avg_info`,e)}
          suffix="min"
          .min=${0}
          .max=${120}
          .step=${1}
          .value=${this.tempReadoutWindowMin}
          @value-changed=${e=>this._fire(`tempReadoutWindowMin`,e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${D(`settings.temp_readout_avg_hint`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.sensor_frozen`,e)}
          .secondary=${D(`settings.sensor_frozen_hint`,e)}
          .checked=${this.sensorFrozenCheckEnabled}
          @toggle-changed=${e=>this._fire(`sensorFrozenCheckEnabled`,e.detail)}
        ></rs-list-row>
        ${this.sensorFrozenCheckEnabled?v`<rs-number-field
                .label=${D(`settings.sensor_frozen_minutes`,e)}
                .info=${D(`settings.sensor_frozen_minutes_info`,e)}
                suffix="min"
                .min=${15}
                .max=${120}
                .step=${5}
                .value=${this.sensorFrozenMinutes}
                @value-changed=${e=>this._fire(`sensorFrozenMinutes`,e.detail.value)}
              ></rs-number-field>`:b}
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.sensor_auto_calibrate`,e)}
          .secondary=${D(`settings.sensor_auto_calibrate_hint`,e)}
          .checked=${this.sensorAutoCalibrateEnabled}
          @toggle-changed=${e=>this._fire(`sensorAutoCalibrateEnabled`,e.detail)}
        ></rs-list-row>
      </div>
    `}static{this.styles=[q.settingsBaseStyles,l`
      .sensor-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-4);
      }
      .split-grid {
        margin-top: var(--rs-space-4);
      }
      .sensor-field {
        min-width: 0;
      }
      .current-value {
        margin-top: var(--rs-space-2);
        font-size: var(--rs-font-md);
        color: var(--primary-text-color);
      }
      .current-value.muted {
        color: var(--secondary-text-color);
      }

      @container (max-width: 520px) {
        .sensor-grid {
          grid-template-columns: 1fr;
        }
      }
    `]}};I([w({attribute:!1})],po.prototype,`hass`,void 0),I([w({type:String})],po.prototype,`outdoorTempSensor`,void 0),I([w({type:String})],po.prototype,`outdoorHumiditySensor`,void 0),I([w({type:String})],po.prototype,`weatherEntity`,void 0),I([w({type:Boolean})],po.prototype,`weatherSplitEnabled`,void 0),I([w({type:String})],po.prototype,`forecastTempEntity`,void 0),I([w({type:String})],po.prototype,`forecastCloudEntity`,void 0),I([w({type:String})],po.prototype,`forecastHumidityEntity`,void 0),I([w({type:String})],po.prototype,`forecastPrecipitationEntity`,void 0),I([w({type:String})],po.prototype,`currentCloudSensor`,void 0),I([w({type:String})],po.prototype,`currentWindSensor`,void 0),I([w({type:String})],po.prototype,`forecastWindEntity`,void 0),I([w({type:Boolean})],po.prototype,`outdoorUnavailableNotify`,void 0),I([w({type:Number})],po.prototype,`sensorStaleMinutes`,void 0),I([w({type:Number})],po.prototype,`tempReadoutWindowMin`,void 0),I([w({type:Boolean})],po.prototype,`sensorFrozenCheckEnabled`,void 0),I([w({type:Number})],po.prototype,`sensorFrozenMinutes`,void 0),I([w({type:Boolean})],po.prototype,`sensorAutoCalibrateEnabled`,void 0),po=I([C(`rs-settings-sensors`)],po),S(),E(),L();var mo=class extends x{constructor(...e){super(...e),this.label=``,this.value=0,this.maxSeconds=3600,this.disabled=!1,this._typing=!1,this._lastCommitted=null}get _inputs(){return[{el:this._hh,cap:Math.floor(this.maxSeconds/3600)},{el:this._mm,cap:59},{el:this._ss,cap:59},{el:this._ms,cap:999}]}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      .label {
        color: var(--mdc-theme-text-secondary-color, var(--secondary-text-color));
        font-size: var(--rs-font-sm, 0.8rem);
        margin-bottom: 4px;
      }

      .row {
        display: flex;
        align-items: center;
        gap: 6px;
        border: 1px solid var(--outline-color, #444);
        border-radius: 8px;
        padding: 6px 10px;
        background: var(--card-background-color);
      }

      .cell {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 0;
      }

      .cell small {
        color: var(--secondary-text-color);
        font-size: 0.65rem;
      }

      .cell input {
        width: 100%;
        background: none;
        border: none;
        color: var(--primary-text-color);
        font: inherit;
        font-variant-numeric: tabular-nums;
        text-align: center;
        padding: 2px 0;
      }

      .cell input:focus {
        outline: none;
      }

      .cell input:disabled {
        color: var(--disabled-text-color);
      }

      .colon {
        color: var(--secondary-text-color);
      }
    `]}_total(e){let[t,n,r,i]=e.map(e=>Number.isFinite(e)?e:0);return Math.max(0,Math.min(this.maxSeconds,t*3600+n*60+r+i/1e3))}_parts(e){let t=Math.max(0,Math.min(this.maxSeconds,e||0));return[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60),Math.round(t*1e3%1e3)]}_text(e){let t=this._parts(this.value??0),n=String(t[e]);return e===1||e===2?n.padStart(2,`0`):n}updated(e){this._lastCommitted===null&&(this._lastCommitted=this.value??0),e.has(`value`)&&!this._typing&&this._syncBoxes(),e.has(`maxSeconds`)&&this._syncBoxes()}_syncBoxes(){let e=[this._hh,this._mm,this._ss,this._ms],t=document.activeElement;e.forEach((e,n)=>{e&&e!==t&&(e.value=this._text(n))})}render(){return v`${this.label?v`<div class="label">${this.label}</div>`:b}
      <div class="row">
        ${[{id:`hh`,caption:`hh`},{id:`mm`,caption:`mm`},{id:`ss`,caption:`ss`},{id:`ms`,caption:`ms`}].map((e,t)=>v`${t>0?v`<span class="colon">:</span>`:b}
              <span class="cell">
                <small>${e.caption}</small>
                <input
                  id=${e.id}
                  type="number"
                  min="0"
                  .max=${String(this._inputs[t].cap)}
                  .value=${this._text(t)}
                  .disabled=${this.disabled}
                  @focus=${()=>this._typing=!0}
                  @blur=${()=>{this._typing=!1,this._commit()}}
                  @keydown=${e=>e.key===`Enter`&&this._commit()}
                />
              </span>`)}
      </div>`}_read(){return[this._hh,this._mm,this._ss,this._ms].map(e=>{let t=Number(e?.value??0);return Number.isFinite(t)?Math.max(0,t):0})}_commit(){let e=this._total(this._read());this.value=e,this._syncBoxes(),e!==Number(this._lastCommitted)&&(this._lastCommitted=e,this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:e}})))}};I([w({attribute:!1})],mo.prototype,`hass`,void 0),I([w({type:String})],mo.prototype,`label`,void 0),I([w({type:Number})],mo.prototype,`value`,void 0),I([w({type:Number})],mo.prototype,`maxSeconds`,void 0),I([w({type:Boolean})],mo.prototype,`disabled`,void 0),I([lt(`#hh`)],mo.prototype,`_hh`,void 0),I([lt(`#mm`)],mo.prototype,`_mm`,void 0),I([lt(`#ss`)],mo.prototype,`_ss`,void 0),I([lt(`#ms`)],mo.prototype,`_ms`,void 0),mo=I([C(`rs-duration-field`)],mo),S(),E(),L();var ho=[`peak`,`mid`,`off`,`ultra_low`],go=`__any`,_o=[{value:`monday`,abbr:`Mo`,key:`mon`},{value:`tuesday`,abbr:`Tu`,key:`tue`},{value:`wednesday`,abbr:`We`,key:`wed`},{value:`thursday`,abbr:`Th`,key:`thu`},{value:`friday`,abbr:`Fr`,key:`fri`},{value:`saturday`,abbr:`Sa`,key:`sat`},{value:`sunday`,abbr:`Su`,key:`sun`}],vo=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`,yo=`M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z`,bo=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,J=class extends q{constructor(...e){super(...e),this.touEnabled=!1,this.touTierSource=`auto`,this.touLookahead=`auto`,this.touRateEntity=``,this.touPeriodEntity=``,this.touNextChangeEntity=``,this.touNextRateEntity=``,this.touNextPeriodEntity=``,this.touNextChangeTier=``,this.touCalendarEntities=[],this.touRateWindows=[],this.touFlagEntities={},this.touPeakThreshold=null,this.touMidThreshold=null,this.touUltraThreshold=null,this.touTierInfo=null,this.touPeriodAliases={},this.touExtraTiers=[],this.touHeatMin=17,this.touHeatMax=28,this.touCoolMin=18,this.touCoolMax=30,this.touSwing=3,this.touMinSavingsPct=0,this.touPriceWeighting=!0,this.touArriveSolver=!0,this.touCopWeighting=!1,this.touFuelCosts={},this._fineTuneOpen=!1}static{this.styles=[...q.settingsBaseStyles,l`
      .hint {
        font-size: 12px;
        color: var(--secondary-text-color);
        margin: 4px 0 12px;
      }
      .tier-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-top: 12px;
      }
      .tier-grid ha-textfield,
      .tier-grid ha-entity-picker,
      .tier-grid ha-select {
        width: 100%;
      }
      .dic-rows {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 8px 0;
      }
      .dic-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 13px;
      }
      .dic-tier {
        font-weight: 500;
        min-width: 150px;
      }
      .dic-price {
        color: var(--secondary-text-color);
        min-width: 90px;
      }
      .dic-count {
        color: var(--secondary-text-color);
        font-size: 11px;
      }
      .dic-now {
        font-size: 11px;
        color: var(--success-color, #43a047);
        border: 1px solid currentColor;
        border-radius: 8px;
        padding: 0 6px;
        margin-left: 4px;
      }
      .dic-next {
        font-size: 11px;
        color: var(--warning-color, #ff9800);
        border: 1px solid currentColor;
        border-radius: 8px;
        padding: 0 6px;
        margin-left: 4px;
      }
      .dic-summary {
        font-size: 13px;
        color: var(--primary-text-color);
        background: rgba(0, 0, 0, 0.04);
        border-radius: 8px;
        padding: 6px 10px;
        margin: 6px 0 2px;
      }
      .dic-next-hint {
        font-size: 12px;
        color: var(--warning-color, #ff9800);
        margin: 2px 0 4px;
      }
      .dic-unmapped-title {
        font-weight: 500;
        margin-top: 10px;
      }
      .vocab-chip {
        font-family: var(--code-font-family, monospace);
        font-size: 12px;
        background: var(--card-background-color, #fff);
        border: 1px solid var(--divider-color, #e0e0e0);
        border-radius: 6px;
        padding: 1px 6px;
      }
      .vocab-chip.alias {
        cursor: pointer;
        border-color: var(--primary-color, #0389ff);
      }
      .col-header {
        font-size: 12px;
        font-weight: 500;
        color: var(--secondary-text-color);
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }
      .fine-tune-row {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-top: 16px;
        padding: 8px 0;
        cursor: pointer;
      }
      .fine-tune-row ha-icon {
        margin-top: 2px;
        color: var(--secondary-text-color);
      }
      .fine-tune-label {
        font-size: 14px;
        font-weight: 500;
      }
      .fine-tune-row .hint {
        margin-bottom: 0;
      }
      .shaping-grid {
        margin-top: 8px;
      }
      .col-header {
        font-size: 12px;
        font-weight: 500;
        color: var(--secondary-text-color);
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }
      .col-span {
        grid-column: 1 / -1;
        font-size: 12px;
        color: var(--secondary-text-color);
        margin-top: 6px;
      }
      .section-label {
        font-size: 14px;
        font-weight: 500;
        margin: 16px 0 4px;
      }
      .radio-option {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 8px 0;
        cursor: pointer;
      }
      .radio-option input {
        margin-top: 3px;
        flex-shrink: 0;
        accent-color: var(--accent-color);
      }
      .radio-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .radio-title {
        font-size: 14px;
        font-weight: 500;
      }
      .radio-desc {
        font-size: 12px;
        color: var(--secondary-text-color);
        line-height: 1.5;
      }
      .mode-fields {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin: 4px 0 8px 26px;
      }
      .mode-fields ha-entity-picker,
      .mode-fields ha-select {
        width: 100%;
      }
      .picker-row {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .picker-row ha-entity-picker {
        flex: 1;
        min-width: 0;
      }
      .source-row {
        align-items: center;
      }
      .source-row .source-del {
        justify-self: end;
      }
      .source-tools {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 4px;
      }
      .source-enabled {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        cursor: pointer;
      }
      .window-row {
        display: flex;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .window-row ha-textfield {
        flex: 1;
        min-width: 90px;
      }
      .window-days {
        display: flex;
        gap: 2px;
      }
      .day-chip {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        font-size: 11px;
        color: var(--secondary-text-color);
        cursor: pointer;
        padding: 2px 3px;
      }
      .day-chip input {
        accent-color: var(--accent-color);
      }
      .window-row--add {
        align-items: center;
        border: 1px dashed var(--divider-color);
        border-radius: 8px;
        padding: 10px 12px;
        cursor: pointer;
        color: var(--secondary-text-color);
        gap: 10px;
      }
      .rule-room {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
      }
      .add-button {
        margin-top: 8px;
      }
      @media (max-width: 500px) {
        .tier-grid {
          grid-template-columns: 1fr;
        }
      }
    `]}_tierMode(){return this.touTierSource===`auto`?this.touPeriodEntity?`period`:Object.values(this.touFlagEntities||{}).some(e=>e)?`flags`:`rate`:this.touTierSource}_lookaheadMode(){return this.touLookahead===`auto`?this.touCalendarEntities.some(e=>e.entity_id)||this.touRateWindows.some(e=>e.start&&e.end)?`calendar`:this.touNextRateEntity||this.touNextPeriodEntity?`next_change_rate`:this.touNextChangeEntity?`next_change`:`next_change_rate`:this.touLookahead}render(){let e=this.hass.language,t=this._tierMode(),n=this._lookaheadMode();return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`tou.enabled`,e)}
          .checked=${this.touEnabled}
          @toggle-changed=${e=>this._fire(`touEnabled`,e.detail)}
        ></rs-list-row>
        <p class="note">${D(`tou.enabled_hint`,e)}</p>
      </div>
      ${this.touEnabled?v`
              <div class="section-label">${D(`tou.source`,e)}</div>
              <div class="hint">${D(`tou.source_hint`,e)}</div>

              <div class="section-label">${D(`tou.tier_from`,e)}</div>
              ${this._radioOption(`tou_src`,`tou.src.rate`,`tou.src.rate_desc`,`rate`,t,e=>this._fire(`touTierSource`,e))}
              ${this._radioOption(`tou_src`,`tou.src.period`,`tou.src.period_desc`,`period`,t,e=>this._fire(`touTierSource`,e))}
              ${this._radioOption(`tou_src`,`tou.src.flags`,`tou.src.flags_desc`,`flags`,t,e=>this._fire(`touTierSource`,e))}
              <div class="mode-fields">
                ${t===`period`?v`<ha-entity-picker
                          .hass=${this.hass}
                          .value=${this.touPeriodEntity}
                          .includeDomains=${[`sensor`,`input_select`]}
                          .label=${D(`tou.period_entity`,e)}
                          @value-changed=${e=>this._fire(`touPeriodEntity`,e.detail?.value??``)}
                        ></ha-entity-picker>
                        ${this._rateAuxPicker()}`:b}
                ${t===`rate`?v`<ha-entity-picker
                          .hass=${this.hass}
                          .value=${this.touRateEntity}
                          .includeDomains=${[`sensor`,`input_number`]}
                          .label=${D(`tou.rate_entity`,e)}
                          @value-changed=${e=>this._fire(`touRateEntity`,e.detail?.value??``)}
                        ></ha-entity-picker>
                        <div class="section-label">${D(`tou.thresholds`,e)}</div>
                        <div class="hint">${D(`tou.thresholds_hint`,e)}</div>
                        <div class="tier-grid">
                          ${this._thresholdField(`touPeakThreshold`,D(`tou.peak_threshold`,e),this.touPeakThreshold)}
                          ${this._thresholdField(`touMidThreshold`,D(`tou.mid_threshold`,e),this.touMidThreshold)}
                          ${this._thresholdField(`touUltraThreshold`,D(`tou.ultra_threshold`,e),this.touUltraThreshold)}
                        </div>`:b}
                ${t===`flags`?v`<div class="hint">${D(`tou.flags_hint`,e)}</div>
                        <div class="tier-grid">
                          ${ho.map(t=>v`<ha-entity-picker
                                .hass=${this.hass}
                                .value=${this.touFlagEntities[t]??``}
                                .includeDomains=${[`input_boolean`,`binary_sensor`]}
                                .label=${D(`tou.tier.${t}`,e)}
                                @value-changed=${e=>{let n={...this.touFlagEntities,[t]:e.detail?.value??``};this._fire(`touFlagEntities`,n)}}
                              ></ha-entity-picker>`)}
                        </div>
                        ${this._rateAuxPicker()}`:b}
              </div>

              <div class="section-label">${D(`tou.future_from`,e)}</div>
              ${this._radioOption(`tou_look`,`tou.lk.calendar`,`tou.lk.calendar_desc`,`calendar`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.next_rate`,`tou.lk.next_rate_desc`,`next_change_rate`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.next_change`,`tou.lk.next_change_desc`,`next_change`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.none`,`tou.lk.none_desc`,`none`,n,e=>this._fire(`touLookahead`,e))}
              <div class="mode-fields">
                ${n===`calendar`?v`${this.touCalendarEntities.map((e,t)=>this._renderCalendarRow(e,t))}
                        ${this.touCalendarEntities.length<4?v`<ha-button class="add-button" @click=${this._addCalendar}>
                                <ha-icon icon="mdi:plus" slot="icon"></ha-icon>
                                ${D(`tou.add_calendar`,e)}
                              </ha-button>`:b}
                        <div class="section-label">${D(`tou.rate_windows`,e)}</div>
                        <div class="hint">${D(`tou.rate_windows_hint`,e)}</div>
                        ${this.touRateWindows.map((e,t)=>this._renderRateWindow(e,t))}
                        <div class="window-row window-row--add" @click=${this._addRateWindow}>
                          <ha-icon icon="mdi:plus"></ha-icon>
                          <span>${D(`tou.add_window`,e)}</span>
                        </div>`:b}
                ${n===`next_change_rate`?v`${this._nextChangeTimeRow()}
                        <div class="picker-row">
                          <ha-entity-picker
                            .hass=${this.hass}
                            .value=${this.touNextRateEntity}
                            .includeDomains=${[`sensor`,`input_number`]}
                            .label=${D(`tou.next_rate_entity`,e)}
                            @value-changed=${e=>this._fire(`touNextRateEntity`,e.detail?.value??``)}
                          ></ha-entity-picker>
                          ${this.touNextRateEntity?v`<ha-icon-button
                                  .path=${vo}
                                  .label=${D(`tou.clear`,e)}
                                  @click=${()=>this._fire(`touNextRateEntity`,``)}
                                ></ha-icon-button>`:b}
                        </div>
                        <div class="hint">${D(`tou.next_rate_hint`,e)}</div>
                        ${this._nextPeriodPicker()}`:b}
                ${n===`next_change`?v`${this._nextChangeTimeRow()} ${this._renderNextTierSelect()}
                        <div class="hint">${D(`tou.next_change_tier_hint`,e)}</div>
                        ${this._nextPeriodPicker()}`:b}
              </div>

              ${this._renderExtraTiers(e)} ${this._renderTierDictionary(e)}

              <div class="fine-tune-row" @click=${()=>this._fineTuneOpen=!this._fineTuneOpen}>
                <ha-icon
                  icon=${this._fineTuneOpen?`mdi:chevron-down`:`mdi:chevron-right`}
                ></ha-icon>
                <div>
                  <div class="fine-tune-label">${D(`tou.fine_tune`,e)}</div>
                  <div class="hint">${D(`tou.fine_tune_hint`,e)}</div>
                </div>
              </div>
              ${this._fineTuneOpen?v`
                      <div class="section-label">${D(`tou.shaping`,e)}</div>
                      <div class="hint">${D(`tou.shaping_hint`,e)}</div>
                      <div class="tier-grid shaping-grid">
                        <div class="col-header">${D(`tou.col_heating`,e)}</div>
                        <div class="col-header">${D(`tou.col_cooling`,e)}</div>
                        ${this._tempField(`touHeatMin`,D(`tou.clamp_min`,e),this.touHeatMin,5,35)}
                        ${this._tempField(`touCoolMin`,D(`tou.clamp_min`,e),this.touCoolMin,5,35)}
                        ${this._tempField(`touHeatMax`,D(`tou.clamp_max`,e),this.touHeatMax,10,40)}
                        ${this._tempField(`touCoolMax`,D(`tou.clamp_max`,e),this.touCoolMax,10,40)}
                        <div class="col-span">${D(`tou.both_steps`,e)}</div>
                        ${this._deltaField(`touSwing`,D(`tou.swing`,e),this.touSwing,0,10)}
                        ${this._savingsField()}
                      </div>
                      <div class="hint">${D(`tou.min_savings_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${D(`tou.price_weighting`,e)}
                        .checked=${this.touPriceWeighting}
                        @toggle-changed=${e=>this._fire(`touPriceWeighting`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${D(`tou.price_weighting_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${D(`tou.arrive_solver`,e)}
                        .checked=${this.touArriveSolver}
                        @toggle-changed=${e=>this._fire(`touArriveSolver`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${D(`tou.arrive_solver_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${D(`tou.cop_weighting`,e)}
                        .checked=${this.touCopWeighting}
                        @toggle-changed=${e=>this._fire(`touCopWeighting`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${D(`tou.cop_weighting_hint`,e)}</div>
                      <div class="section-label">${D(`tou.fuel_prices`,e)}</div>
                      <div class="hint">${D(`tou.fuel_prices_hint`,e)}</div>
                      ${this._fuelCostField(`gas`,`tou.fuel_gas`)}
                      ${this._fuelCostField(`oil`,`tou.fuel_oil`)}
                      ${this._fuelCostField(`propane`,`tou.fuel_propane`)}
                    `:b}
            `:b}
    `}_fuelCostField(e,t){let n=this.hass.language;return v`<rs-number-field
      allow-empty
      .hass=${this.hass}
      .label=${D(t,n)}
      suffix="$/kWh"
      .step=${.001}
      .min=${0}
      .max=${10}
      .value=${this.touFuelCosts[e]??null}
      @value-changed=${t=>{let n={...this.touFuelCosts};t.detail.value===null?delete n[e]:n[e]=t.detail.value,this._fire(`touFuelCosts`,n)}}
    ></rs-number-field>`}_radioOption(e,t,n,r,i,a){let o=this.hass.language;return v`<label class="radio-option">
      <input
        type="radio"
        name=${e}
        .checked=${i===r}
        @change=${()=>a(r)}
      />
      <span class="radio-text">
        <span class="radio-title">${D(t,o)}</span>
        <span class="radio-desc">${D(n,o)}</span>
      </span>
    </label>`}_rateAuxPicker(){let e=this.hass.language;return v`<div>
      <ha-entity-picker
        .hass=${this.hass}
        .value=${this.touRateEntity}
        .includeDomains=${[`sensor`,`input_number`]}
        .label=${D(`tou.rate_entity`,e)}
        @value-changed=${e=>this._fire(`touRateEntity`,e.detail?.value??``)}
      ></ha-entity-picker>
      <div class="hint">${D(`tou.rate_aux_hint`,e)}</div>
    </div>`}_nextChangeTimeRow(){let e=this.hass.language;return v`<div class="picker-row">
      <ha-entity-picker
        .hass=${this.hass}
        .value=${this.touNextChangeEntity}
        .includeDomains=${[`sensor`,`input_datetime`]}
        .label=${D(`tou.next_change_entity`,e)}
        @value-changed=${e=>this._fire(`touNextChangeEntity`,e.detail?.value??``)}
      ></ha-entity-picker>
      ${this.touNextChangeEntity?v`<ha-icon-button
              .path=${vo}
              .label=${D(`tou.clear`,e)}
              @click=${()=>this._fire(`touNextChangeEntity`,``)}
            ></ha-icon-button>`:b}
    </div>`}_nextPeriodPicker(){let e=this.hass.language;return v` <div class="picker-row">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this.touNextPeriodEntity}
          .includeDomains=${[`sensor`,`input_select`]}
          .label=${D(`tou.next_period_entity`,e)}
          @value-changed=${e=>this._fire(`touNextPeriodEntity`,e.detail?.value??``)}
        ></ha-entity-picker>
        ${this.touNextPeriodEntity?v`<ha-icon-button
                .path=${vo}
                .label=${D(`tou.clear`,e)}
                @click=${()=>this._fire(`touNextPeriodEntity`,``)}
              ></ha-icon-button>`:b}
      </div>
      <div class="hint">${D(`tou.next_period_hint`,e)}</div>`}_renderNextTierSelect(){let e=this.hass.language;return v`<ha-select
      .label=${D(`tou.next_change_tier`,e)}
      .value=${this.touNextChangeTier||go}
      .options=${[{value:go,label:D(`tou.not_set`,e)},...ho.map(t=>({value:t,label:D(`tou.tier.${t}`,e)}))]}
      @selected=${e=>{let t=R(e);t&&this._fire(`touNextChangeTier`,t===go?``:t)}}
      @closed=${e=>e.stopPropagation()}
      fixedMenuPosition
    ></ha-select>`}_tempField(e,t,n,r,i){let a=sn(r,i,this.hass);return v`<ha-textfield
      type="number"
      .value=${String(M(n,this.hass))}
      .label=${t}
      .suffix=${j(this.hass)}
      min=${a.min}
      max=${a.max}
      step=${on(this.hass)}
      @change=${t=>{let n=parseFloat(t.target.value);isNaN(n)||this._fire(e,nn(n,this.hass))}}
    ></ha-textfield>`}_deltaField(e,t,n,r,i){return v`<ha-textfield
      type="number"
      .value=${String(N(n,this.hass))}
      .label=${t}
      .suffix=${`Δ${j(this.hass)}`}
      min=${String(N(r,this.hass))}
      max=${String(N(i,this.hass))}
      step=${on(this.hass)}
      @change=${t=>{let n=parseFloat(t.target.value);isNaN(n)||this._fire(e,rn(n,this.hass))}}
    ></ha-textfield>`}_savingsField(){let e=this.hass.language;return v`<ha-textfield
      type="number"
      .value=${String(this.touMinSavingsPct)}
      .label=${D(`tou.min_savings`,e)}
      .suffix=${`%`}
      min="0"
      max="99"
      step="1"
      @change=${e=>{let t=parseFloat(e.target.value);isNaN(t)||this._fire(`touMinSavingsPct`,Math.min(99,Math.max(0,Math.round(t))))}}
    ></ha-textfield>`}_thresholdField(e,t,n){return v`<ha-textfield
      type="number"
      step="0.001"
      .value=${n==null?``:String(n)}
      .label=${t}
      @change=${t=>{let n=t.target.value.trim(),r=n===``?null:parseFloat(n);this._fire(e,r==null||isNaN(r)?null:r)}}
    ></ha-textfield>`}_renderCalendarRow(e,t){return v`
      <div class="rule-room">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${e.entity_id}
          .includeDomains=${[`calendar`]}
          style="flex:1"
          @value-changed=${e=>{let n=[...this.touCalendarEntities];n[t]={...n[t],entity_id:e.detail?.value??``},this._fire(`touCalendarEntities`,n)}}
        ></ha-entity-picker>
        <ha-select
          .value=${e.tier}
          .options=${ho.map(e=>({value:e,label:D(`tou.tier.${e}`,this.hass.language)}))}
          @selected=${e=>{let n=R(e);if(n){let e=[...this.touCalendarEntities];e[t]={...e[t],tier:n},this._fire(`touCalendarEntities`,e)}}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
        <ha-icon-button
          .path=${vo}
          @click=${()=>this._fire(`touCalendarEntities`,this.touCalendarEntities.filter((e,n)=>n!==t))}
        ></ha-icon-button>
      </div>
    `}_addCalendar(){this._fire(`touCalendarEntities`,[...this.touCalendarEntities,{entity_id:``,tier:`peak`}])}_addRateWindow(){this._fire(`touRateWindows`,[...this.touRateWindows,{id:self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`,rate:0,start:``,end:``,days:[]}])}_renderRateWindow(e,t){let n=this.hass.language,r=e=>{let n=[...this.touRateWindows];n[t]={...n[t],...e},this._fire(`touRateWindows`,n)},i=t=>r({days:e.days.includes(t)?e.days.filter(e=>e!==t):[...e.days,t]});return v`<div class="window-row">
      <ha-textfield
        type="number"
        step="0.001"
        .value=${String(e.rate)}
        .label=${D(`tou.win_rate`,n)}
        @change=${e=>{let t=parseFloat(e.target.value);isNaN(t)||r({rate:t})}}
      ></ha-textfield>
      <ha-textfield
        .value=${e.start}
        .label=${D(`tou.win_start`,n)}
        pattern="[0-9]{1,2}:[0-9]{2}"
        @change=${e=>r({start:e.target.value})}
      ></ha-textfield>
      <ha-textfield
        .value=${e.end}
        .label=${D(`tou.win_end`,n)}
        pattern="[0-9]{1,2}:[0-9]{2}"
        @change=${e=>r({end:e.target.value})}
      ></ha-textfield>
      <div class="window-days">
        ${_o.map(t=>v`<label class="day-chip" title=${D(`tou.day.${t.key}`,n)}>
              <input
                type="checkbox"
                .checked=${e.days.includes(t.value)}
                @change=${()=>i(t.value)}
              />
              <span>${t.abbr}</span>
            </label>`)}
      </div>
      <ha-icon-button
        .path=${vo}
        .label=${D(`tou.clear`,n)}
        @click=${()=>this._fire(`touRateWindows`,this.touRateWindows.filter((e,n)=>n!==t))}
      ></ha-icon-button>
    </div>`}_num(e){return new Intl.NumberFormat(O,{maximumFractionDigits:4}).format(e)}_rateText(e,t,n){if(!e||e.rate==null||e.kind==null)return D(`tou.dic_no_price`,n);let r=t?` ${t}`:``,i=(e.count!=null&&e.count>=2&&e.min!=null&&e.max!=null&&e.min<e.max?`${this._num(e.min)}–${this._num(e.max)}${r}`:null)??`${this._num(e.rate)}${r}`;return e.kind===`cutoff`?`≥ ${i}`:e.kind===`last`?`${i} (${D(`tou.dic_last_known`,n)})`:i}_clock(e){return new Date(e*1e3).toLocaleTimeString(O,{hour:`2-digit`,minute:`2-digit`})}_summaryLine(e,t){let n=[];if(e.current){let r=e.unit?` ${e.unit}`:``,i=e.current.stale?` (${D(`tou.dic_last_known`,t)})`:``;n.push(`${D(`tou.dic_now_label`,t)} ${this._tierName(e.current.tier,e,t)} · ${this._num(e.current.rate)}${r}${i}`)}if(e.next){let r=e.next.rate==null?``:` · ${this._num(e.next.rate)}${e.unit?` ${e.unit}`:``}`,i=e.next.stale?` (${D(`tou.dic_last_known`,t)})`:``,a=e.next.ts==null?``:` ${this._clock(e.next.ts)}`;n.push(`${D(`tou.dic_next_label`,t)} ${this._tierName(e.next.tier,e,t)}${a}${r}${i}`)}let r=e.next_hint?D(`tou.dic_next_hint_${e.next_hint}`,t):``;return n.length===0&&!r?b:v`${n.length?v`<div class="dic-summary">${n.join(` — `)}</div>`:b}${r?v`<div class="dic-next-hint">${r}</div>`:b}`}_assignAlias(e,t){let n={...this.touPeriodAliases};t===``?delete n[e]:n[e]=t,this._fire(`touPeriodAliases`,n)}_tierName(e,t,n){return t.tiers[e]?.label??D(`tou.tier.${e}`,n)}_renderExtraTiers(e){let t=this.touExtraTiers??[],n=(e,n)=>this._fire(`touExtraTiers`,t.map((t,r)=>r===e?{...t,...n}:t)),r=e=>this._fire(`touExtraTiers`,t.filter((t,n)=>n!==e)),i=(e,n)=>{let r=e+n;if(r<0||r>=t.length)return;let i=[...t],[a]=i.splice(e,1);i.splice(r,0,a),this._fire(`touExtraTiers`,i)};return v`
      <div class="section-label">${D(`tou.sources_title`,e)}</div>
      <div class="hint">${D(`tou.sources_hint`,e)}</div>
      ${t.map((a,o)=>v`<div class="tier-grid source-row">
            <ha-textfield
              .label=${D(`tou.source_name`,e)}
              .value=${a.name??``}
              @change=${e=>n(o,{name:e.target.value.trim()})}
            ></ha-textfield>
            <div class="picker-row">
              <ha-entity-picker
                .hass=${this.hass}
                .value=${a.entity_id??``}
                .includeDomains=${[`sensor`,`binary_sensor`,`select`,`input_boolean`,`input_select`,`input_number`]}
                .label=${D(`tou.source_entity`,e)}
                @value-changed=${e=>n(o,{entity_id:e.detail?.value??``})}
              ></ha-entity-picker>
              <ha-icon-button
                class="source-del"
                .path=${vo}
                .label=${D(`tou.source_delete`,e)}
                @click=${()=>r(o)}
              ></ha-icon-button>
            </div>
            <ha-select
              .label=${D(`tou.source_kind`,e)}
              .value=${a.kind??`binary_on`}
              .options=${[{value:`binary_on`,label:D(`tou.source_kind.binary_on`,e)},{value:`numeric_above`,label:D(`tou.source_kind.numeric_above`,e)},{value:`numeric_below`,label:D(`tou.source_kind.numeric_below`,e)},{value:`state`,label:D(`tou.source_kind.state`,e)}]}
              @selected=${e=>{let t=R(e);(t===`binary_on`||t===`numeric_above`||t===`numeric_below`||t===`state`)&&n(o,{kind:t})}}
              @closed=${e=>e.stopPropagation()}
              fixedMenuPosition
            ></ha-select>
            ${a.kind===`numeric_above`||a.kind===`numeric_below`?v`<ha-textfield
                    type="number"
                    .label=${D(`tou.source_threshold`,e)}
                    .value=${String(a.threshold??0)}
                    @change=${e=>n(o,{threshold:parseFloat(e.target.value)||0})}
                  ></ha-textfield>`:a.kind===`state`?v`<ha-textfield
                      .label=${D(`tou.source_states`,e)}
                      .value=${(a.states??[]).join(`, `)}
                      @change=${e=>n(o,{states:e.target.value.split(`,`).map(e=>e.trim()).filter(e=>e)})}
                    ></ha-textfield>`:v`<div></div>`}
            <rs-duration-field
              .label=${D(`tou.source_for`,e)}
              .value=${a.for_seconds??300}
              @value-changed=${e=>n(o,{for_seconds:e.detail.value})}
            ></rs-duration-field>
            <ha-textfield
              type="number"
              .label=${D(`tou.source_cost`,e)}
              .value=${a.cost==null?``:String(a.cost)}
              step="0.001"
              @change=${e=>{let t=e.target.value.trim();n(o,{cost:t===``?null:parseFloat(t)})}}
            ></ha-textfield>
            <div class="source-tools">
              <label class="source-enabled">
                <input
                  type="checkbox"
                  .checked=${a.enabled!==!1}
                  @change=${e=>n(o,{enabled:e.target.checked})}
                />
                <span>${D(`tou.source_enabled`,e)}</span>
              </label>
              <ha-icon-button
                .path=${yo}
                .label=${D(`tou.row_up`,e)}
                .disabled=${o===0}
                @click=${()=>i(o,-1)}
              ></ha-icon-button>
              <ha-icon-button
                .path=${bo}
                .label=${D(`tou.row_down`,e)}
                .disabled=${o>=t.length-1}
                @click=${()=>i(o,1)}
              ></ha-icon-button>
            </div>
          </div>`)}
      ${t.length>0?v`<div class="hint">${D(`tou.sources_cost_hint`,e)}</div>`:b}
      <div class="window-row window-row--add" @click=${()=>this._fire(`touExtraTiers`,[...t,{id:`x${Date.now().toString(36)}`,name:D(`tou.source_default_name`,e),entity_id:``,kind:`binary_on`,for_seconds:300,cost:null,enabled:!0}])}>
        <ha-icon icon="mdi:plus"></ha-icon>
        <span>${D(`tou.source_add`,e)}</span>
      </div>
    `}_renderTierDictionary(e){let t=this.touTierInfo;return t===null?v`
        <div class="section-label">${D(`tou.dic_title`,e)}</div>
        <div class="hint">${D(`tou.dic_hint`,e)}</div>
        <div class="hint">${D(`tou.dic_not_running`,e)}</div>
      `:v`
      <div class="section-label">${D(`tou.dic_title`,e)}</div>
      <div class="hint">${D(`tou.dic_hint`,e)}</div>
      ${this._summaryLine(t,e)}
      <div class="dic-rows">
        ${Object.keys(t.tiers).map(n=>this._renderDicRow(n,t,e))}
      </div>
      ${(t.unmapped??[]).length>0?this._renderUnmapped(t,e):b}
      <div class="hint">${D(`tou.dic_cutoff_hint`,e)}</div>
    `}_renderDicRow(e,t,n){let r=t.tiers[e],i=r?.current?v`<span class="dic-now">${D(`tou.dic_now`,n)}</span>`:b,a=t.next?.tier===e?v`<span class="dic-next">${D(`tou.dic_next_badge`,n)}</span>`:b,o=(r?.names??[]).map(e=>this._renderVocabChip(e,n));return v`
      <div class="dic-row">
        <span class="dic-tier"
          >${r?.label||D(`tou.tier.${e}`,n)}${i}${a}</span
        >
        <span class="dic-price">${this._rateText(r,t.unit,n)}</span>
        <span>${o}</span>
      </div>
    `}_renderVocabChip(e,t){return this.touPeriodAliases[e]?v`<span
      class="vocab-chip alias"
      title=${D(`tou.dic_remove_alias`,t)}
      @click=${()=>this._assignAlias(e,``)}
      >${e} ×</span
    >`:v`<span class="vocab-chip">${e}</span>`}_renderUnmapped(e,t){return v`
      <div class="dic-unmapped-title">${D(`tou.dic_unmapped_title`,t)}</div>
      <div class="hint">${D(`tou.dic_unmapped_hint`,t)}</div>
      <div class="dic-rows">${e.unmapped.map(e=>this._renderUnmappedRow(e,t))}</div>
    `}_renderUnmappedRow(e,t){return v`
      <div class="dic-row">
        <span class="vocab-chip">${e.state}</span>
        <span class="dic-count">×${e.count}</span>
        <ha-select
          .label=${D(`tou.dic_assign`,t)}
          .value=${this.touPeriodAliases[e.state]??``}
          .options=${ho.map(e=>({value:e,label:D(`tou.tier.${e}`,t)}))}
          @selected=${t=>{let n=R(t);n&&this._assignAlias(e.state,n)}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
      </div>
    `}};I([w({attribute:!1})],J.prototype,`hass`,void 0),I([w({type:Boolean})],J.prototype,`touEnabled`,void 0),I([w({type:String})],J.prototype,`touTierSource`,void 0),I([w({type:String})],J.prototype,`touLookahead`,void 0),I([w({type:String})],J.prototype,`touRateEntity`,void 0),I([w({type:String})],J.prototype,`touPeriodEntity`,void 0),I([w({type:String})],J.prototype,`touNextChangeEntity`,void 0),I([w({type:String})],J.prototype,`touNextRateEntity`,void 0),I([w({type:String})],J.prototype,`touNextPeriodEntity`,void 0),I([w({type:String})],J.prototype,`touNextChangeTier`,void 0),I([w({type:Array})],J.prototype,`touCalendarEntities`,void 0),I([w({type:Array})],J.prototype,`touRateWindows`,void 0),I([w({attribute:!1})],J.prototype,`touFlagEntities`,void 0),I([w({attribute:!1})],J.prototype,`touPeakThreshold`,void 0),I([w({attribute:!1})],J.prototype,`touMidThreshold`,void 0),I([w({attribute:!1})],J.prototype,`touUltraThreshold`,void 0),I([w({attribute:!1})],J.prototype,`touTierInfo`,void 0),I([w({attribute:!1})],J.prototype,`touPeriodAliases`,void 0),I([w({type:Array})],J.prototype,`touExtraTiers`,void 0),I([w({type:Number})],J.prototype,`touHeatMin`,void 0),I([w({type:Number})],J.prototype,`touHeatMax`,void 0),I([w({type:Number})],J.prototype,`touCoolMin`,void 0),I([w({type:Number})],J.prototype,`touCoolMax`,void 0),I([w({type:Number})],J.prototype,`touSwing`,void 0),I([w({type:Number})],J.prototype,`touMinSavingsPct`,void 0),I([w({type:Boolean})],J.prototype,`touPriceWeighting`,void 0),I([w({type:Boolean})],J.prototype,`touArriveSolver`,void 0),I([w({type:Boolean})],J.prototype,`touCopWeighting`,void 0),I([w({attribute:!1})],J.prototype,`touFuelCosts`,void 0),I([T()],J.prototype,`_fineTuneOpen`,void 0),J=I([C(`rs-settings-tou`)],J),S(),E(),L();var xo=class extends q{constructor(...e){super(...e),this.controlMode=`rhc`,this.outdoorCoolingMin=16,this.outdoorHeatingMax=22,this.predictionEnabled=!0,this.activityLogEnabled=!1,this.scheduleOffAction=`eco`}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <span class="field-label">${D(`settings.control_mode`,e)}</span>
        <rs-segmented
          .label=${D(`settings.control_mode`,e)}
          .options=${[{value:`rhc`,label:D(`settings.control_mode_rhc`,e),icon:`mdi:brain`},{value:`bangbang`,label:D(`settings.control_mode_simple`,e),icon:`mdi:toggle-switch-outline`}]}
          .value=${this.controlMode}
          @value-changed=${e=>this._setControlMode(e.detail.value)}
        ></rs-segmented>
        <p class="hint">${D(`settings.control_mode_hint`,e)}</p>
      </div>

      <div class="settings-section">
        <div class="threshold-grid">
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${D(`settings.outdoor_cooling_min`,e)}
            .hint=${D(`settings.outdoor_cooling_min_hint`,e)}
            .min=${-10}
            .max=${40}
            .value=${this.outdoorCoolingMin}
            @value-changed=${e=>this._fire(`outdoorCoolingMin`,e.detail.value)}
          ></rs-number-field>
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${D(`settings.outdoor_heating_max`,e)}
            .hint=${D(`settings.outdoor_heating_max_hint`,e)}
            .min=${0}
            .max=${40}
            .value=${this.outdoorHeatingMax}
            @value-changed=${e=>this._fire(`outdoorHeatingMax`,e.detail.value)}
          ></rs-number-field>
        </div>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.prediction_enabled`,e)}
          .secondary=${D(`settings.prediction_enabled_hint`,e)}
          .checked=${this.predictionEnabled}
          @toggle-changed=${e=>this._fire(`predictionEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.activity_log_enabled`,e)}
          .secondary=${D(`settings.activity_log_enabled_hint`,e)}
          .checked=${this.activityLogEnabled}
          @toggle-changed=${e=>this._fire(`activityLogEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <span class="field-label">${D(`schedule.off_action_label`,e)}</span>
        <rs-segmented
          wrap
          .label=${D(`schedule.off_action_label`,e)}
          .options=${[{value:`eco`,label:D(`schedule.off_action_eco`,e),icon:`mdi:leaf`},{value:`off`,label:D(`schedule.off_action_off`,e),icon:`mdi:power`}]}
          .value=${this.scheduleOffAction}
          @value-changed=${e=>{let t=e.detail.value;t&&t!==this.scheduleOffAction&&this._fire(`scheduleOffAction`,t)}}
        ></rs-segmented>
      </div>
    `}_setControlMode(e){this.controlMode!==e&&this._fire(`controlMode`,e)}static{this.styles=[q.settingsBaseStyles,l`
      .hint {
        color: var(--secondary-text-color);
        font-size: 13px;
        line-height: 1.5;
        margin: var(--rs-space-3) 0 0;
      }
      .settings-section > .hint:first-child {
        margin: 0 0 var(--rs-space-3);
      }
      .helper-text {
        margin: 10px 0 0;
      }
      .helper-link {
        display: inline-block;
        margin-top: 6px;
        font-size: 12px;
        color: var(--primary-color);
        text-decoration: none;
      }
      .helper-link:hover {
        text-decoration: underline;
      }
    `]}};I([w({attribute:!1})],xo.prototype,`hass`,void 0),I([w({type:String})],xo.prototype,`controlMode`,void 0),I([w({type:Number})],xo.prototype,`outdoorCoolingMin`,void 0),I([w({type:Number})],xo.prototype,`outdoorHeatingMax`,void 0),I([w({type:Boolean})],xo.prototype,`predictionEnabled`,void 0),I([w({type:Boolean})],xo.prototype,`activityLogEnabled`,void 0),I([w({type:String})],xo.prototype,`scheduleOffAction`,void 0),xo=I([C(`rs-settings-control`)],xo),S(),E(),L();var So=class extends q{constructor(...e){super(...e),this.presenceEnabled=!1,this.presencePersons=[],this.presenceAwayAction=`eco`,this.presenceClearsOverride=!1}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`presence.switch`,e)}
          .checked=${this.presenceEnabled}
          @toggle-changed=${e=>this._fire(`presenceEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.presenceEnabled?v`
              <div class="settings-section stack">
                <p class="note">${D(`presence.hint_detail`,e)}</p>
                ${this.presencePersons.length>0?v`
                        <div class="person-list">
                          ${this.presencePersons.map(t=>{let n=this.hass.states[t]?.attributes?.friendly_name??t.split(`.`).slice(1).join(`.`);return v`
                              <div class="person-row">
                                <ha-icon icon="mdi:account" aria-hidden="true"></ha-icon>
                                <span class="person-name">${n}</span>
                                <rs-icon-button
                                  size="sm"
                                  icon="mdi:close"
                                  .label=${D(`common.remove_named`,e,{name:String(n)})}
                                  @click=${()=>this._fire(`presencePersons`,this.presencePersons.filter(e=>e!==t))}
                                ></rs-icon-button>
                              </div>
                            `})}
                        </div>
                      `:b}
                <ha-entity-picker
                  .hass=${this.hass}
                  .includeDomains=${[`person`,`device_tracker`,`binary_sensor`,`input_boolean`]}
                  .entityFilter=${e=>!this.presencePersons.includes(e.entity_id)}
                  .label=${D(`presence.add_entity`,e)}
                  @value-changed=${e=>{let t=e.detail?.value;t&&!this.presencePersons.includes(t)&&this._fire(`presencePersons`,[...this.presencePersons,t]);let n=e.target;n.value=``}}
                ></ha-entity-picker>
              </div>
              <div class="settings-section">
                <span class="field-label">${D(`presence.away_action_label`,e)}</span>
                <rs-segmented
                  wrap
                  .label=${D(`presence.away_action_label`,e)}
                  .options=${[{value:`eco`,label:D(`presence.away_action_eco`,e),icon:`mdi:leaf`},{value:`off`,label:D(`presence.away_action_off`,e),icon:`mdi:power`}]}
                  .value=${this.presenceAwayAction}
                  @value-changed=${e=>{let t=e.detail.value;t&&t!==this.presenceAwayAction&&this._fire(`presenceAwayAction`,t)}}
                ></rs-segmented>
              </div>
              <div class="settings-section">
                <rs-list-row
                  switch
                  wrap
                  .heading=${D(`presence.clears_override_label`,e)}
                  .secondary=${D(`presence.clears_override_hint`,e)}
                  .checked=${this.presenceClearsOverride}
                  @toggle-changed=${e=>this._fire(`presenceClearsOverride`,e.detail)}
                ></rs-list-row>
              </div>
            `:b}
    `}static{this.styles=[q.settingsBaseStyles,l`
      .person-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .person-row {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        padding: 2px 4px 2px 12px;
        border-radius: var(--rs-radius-sm);
        background: var(--rs-fill);
        --mdc-icon-size: 18px;
      }
      .person-row ha-icon {
        color: var(--secondary-text-color);
      }
      .person-name {
        flex: 1;
        min-width: 0;
        font-size: var(--rs-font-md);
        font-weight: 500;
        overflow-wrap: anywhere;
      }
    `]}};I([w({attribute:!1})],So.prototype,`hass`,void 0),I([w({type:Boolean})],So.prototype,`presenceEnabled`,void 0),I([w({type:Array})],So.prototype,`presencePersons`,void 0),I([w({type:String})],So.prototype,`presenceAwayAction`,void 0),I([w({type:Boolean})],So.prototype,`presenceClearsOverride`,void 0),So=I([C(`rs-settings-presence`)],So),S(),E(),L();var Co=class extends q{constructor(...e){super(...e),this.vacationActive=!1,this.vacationTemp=15,this.vacationUntil=``,this._time=`00:00`}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`vacation.switch`,e)}
          .secondary=${D(`vacation.hint`,e)}
          .checked=${this.vacationActive}
          @toggle-changed=${e=>{let t=e.detail;this._fire(`vacationActive`,t),t||this._fire(`vacationUntil`,``)}}
        ></rs-list-row>
      </div>

      ${this.vacationActive?v`
              <div class="settings-section">
                <div class="threshold-grid" style="align-items: end">
                  <div class="threshold-field end">${this._renderEndDate()}</div>
                  <rs-number-field
                    .hass=${this.hass}
                    kind="temperature"
                    .label=${D(`vacation.setback_temp`,e)}
                    .min=${5}
                    .max=${25}
                    .value=${this.vacationTemp}
                    @value-changed=${e=>this._fire(`vacationTemp`,e.detail.value)}
                  ></rs-number-field>
                </div>
              </div>
            `:b}
    `}_renderEndDate(){let e=this.hass.language;if(customElements.get(`ha-selector`)){let[t,n]=this.vacationUntil?this.vacationUntil.split(`T`):[``,``];return v`<div class="end-date">
        <ha-selector
          class="date"
          .hass=${this.hass}
          .selector=${{date:{}}}
          .label=${D(`vacation.end_day`,e)}
          .required=${!1}
          .value=${t}
          @value-changed=${e=>{e.stopPropagation(),this._setEnd(e.detail.value??``,n||this._time)}}
        ></ha-selector>
        <ha-selector
          class="time"
          .hass=${this.hass}
          .selector=${{time:{no_second:!0}}}
          .label=${D(`vacation.end_time`,e)}
          .required=${!1}
          .value=${n||this._time}
          @value-changed=${e=>{e.stopPropagation(),this._time=(e.detail.value??``).slice(0,5)||`00:00`,t&&this._setEnd(t,this._time)}}
        ></ha-selector>
      </div>`}return v`<label class="field-label" for="vacation-until"
        >${D(`vacation.end_date`,e)}</label
      >
      <ha-textfield
        id="vacation-until"
        .value=${this.vacationUntil}
        aria-label=${D(`vacation.end_date`,e)}
        type="datetime-local"
        @change=${e=>this._fire(`vacationUntil`,e.target.value)}
      ></ha-textfield>`}_setEnd(e,t){let n=e?`${e}T${t.slice(0,5)||`00:00`}`:``;n!==this.vacationUntil&&this._fire(`vacationUntil`,n)}static{this.styles=[q.settingsBaseStyles,l`
      /* the time field carries its label above, the date field inside: align their bottoms */
      /* date and time need the whole row, a 12-hour time field is wide */
      .threshold-field.end {
        grid-column: 1 / -1;
      }
      .end-date {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: var(--rs-space-4) var(--rs-space-2);
      }
      .end-date .date {
        flex: 0 1 240px;
        min-width: 0;
        /* ha-input keeps 8 px for a hint it does not show */
        margin-bottom: -8px;
      }
      .end-date .time {
        flex: none;
        width: auto;
      }
      .threshold-field .field-label {
        margin: 0;
        color: var(--secondary-text-color);
        font-size: var(--rs-font-sm);
      }
    `]}};I([w({attribute:!1})],Co.prototype,`hass`,void 0),I([w({type:Boolean})],Co.prototype,`vacationActive`,void 0),I([w({type:Number})],Co.prototype,`vacationTemp`,void 0),I([w({type:String})],Co.prototype,`vacationUntil`,void 0),I([T()],Co.prototype,`_time`,void 0),Co=I([C(`rs-settings-vacation`)],Co),S(),E(),L();var wo=class extends q{constructor(...e){super(...e),this.valveProtectionEnabled=!1,this.valveProtectionInterval=7}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`valve_protection.title`,e)}
          .secondary=${D(`valve_protection.hint`,e)}
          .checked=${this.valveProtectionEnabled}
          @toggle-changed=${e=>this._fire(`valveProtectionEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.valveProtectionEnabled?v`
              <div class="settings-section">
                <div class="threshold-grid">
                  <rs-number-field
                    .label=${D(`valve_protection.interval_label`,e)}
                    .suffix=${D(`valve_protection.interval_suffix`,e)}
                    .hint=${D(`valve_protection.interval_hint`,e)}
                    .min=${1}
                    .max=${90}
                    .value=${this.valveProtectionInterval}
                    @value-changed=${e=>this._fire(`valveProtectionInterval`,e.detail.value)}
                  ></rs-number-field>
                </div>
              </div>
            `:b}
    `}static{this.styles=[q.settingsBaseStyles]}};I([w({attribute:!1})],wo.prototype,`hass`,void 0),I([w({type:Boolean})],wo.prototype,`valveProtectionEnabled`,void 0),I([w({type:Number})],wo.prototype,`valveProtectionInterval`,void 0),wo=I([C(`rs-settings-valve`)],wo),S(),E(),L();var To=class extends x{constructor(...e){super(...e),this.label=``,this.icon=``,this.confirmMessage=``,this.confirmHeading=``,this.confirmLabel=``,this.disabled=!1,this.destructive=!1,this.accessibleLabel=``,this._asking=!1}static{this.styles=[F,l`
      :host {
        display: block;
      }

      .confirm-btn {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-height: var(--rs-touch);
        background: transparent;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2) var(--rs-space-4);
        font-size: var(--rs-font-md);
        font-family: inherit;
        cursor: pointer;
        color: var(--primary-text-color);
        transition:
          background-color 0.2s,
          color 0.2s;
        --mdc-icon-size: 18px;
      }

      .confirm-btn:hover:not([disabled]) {
        background: var(--rs-fill);
      }

      .confirm-btn:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }

      .confirm-btn.destructive {
        border-color: var(--rs-err);
        color: var(--rs-err-text);
      }

      .confirm-btn.destructive:hover:not([disabled]) {
        background: color-mix(in srgb, var(--rs-err) 12%, transparent);
      }

      .confirm-btn[disabled] {
        opacity: 0.5;
        cursor: not-allowed;
      }

      @media (prefers-reduced-motion: reduce) {
        .confirm-btn {
          transition: none;
        }
      }
    `]}render(){return v`
      <button
        type="button"
        class="confirm-btn ${this.destructive?`destructive`:``}"
        ?disabled=${this.disabled}
        aria-label=${this.accessibleLabel||b}
        @click=${this._onClick}
      >
        ${this.icon?v`<ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon>`:b}
        ${this.label}
      </button>
      <rs-confirm-dialog
        .open=${this._asking}
        .heading=${this.confirmHeading||this.label}
        .icon=${this.icon||`mdi:alert-outline`}
        .message=${this.confirmMessage}
        .confirmLabel=${this.confirmLabel||this.label}
        .destructive=${this.destructive}
        @cancel=${()=>this._asking=!1}
        @confirm=${this._onConfirm}
      ></rs-confirm-dialog>
    `}_onClick(){this.disabled||(this.confirmMessage?this._asking=!0:this._fire())}_onConfirm(){this._asking=!1,this._fire()}_fire(){this.dispatchEvent(new CustomEvent(`confirmed`,{bubbles:!0,composed:!0}))}};I([w({type:String})],To.prototype,`label`,void 0),I([w({type:String})],To.prototype,`icon`,void 0),I([w({type:String})],To.prototype,`confirmMessage`,void 0),I([w({type:String})],To.prototype,`confirmHeading`,void 0),I([w({type:String})],To.prototype,`confirmLabel`,void 0),I([w({type:Boolean})],To.prototype,`disabled`,void 0),I([w({type:Boolean})],To.prototype,`destructive`,void 0),I([w({type:String})],To.prototype,`accessibleLabel`,void 0),I([T()],To.prototype,`_asking`,void 0),To=I([C(`rs-confirm-button`)],To),S(),E(),L();function Eo(e,t){if(e.members.length===0)return`compressor.draft_no_members`;let n=t.filter(t=>t!==e);if(e.members.some(e=>n.some(t=>t.members.includes(e))))return`error.duplicate_member`;let r=e.master_entity;if(r){if(e.members.includes(r))return`error.master_in_members`;if(n.some(e=>e.members.includes(r)))return`error.master_is_other_member`;if(n.some(e=>e.master_entity===r))return`error.duplicate_master`}return null}var Do=class extends q{constructor(...e){super(...e),this.compressorGroups=[],this._memberFilter=e=>{let t=e.entity_id;if(t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`))return!1;for(let e of this.compressorGroups)if(e.members.includes(t)||e.master_entity===t)return!1;return!0},this._masterFilter=e=>{let t=e.entity_id;if(t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`))return!1;for(let e of this.compressorGroups)if(e.members.includes(t)||e.master_entity===t)return!1;return!0}}static{this.styles=[...q.settingsBaseStyles,On,er,l`
      .group {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
      }
      .group .field-label {
        margin: var(--rs-space-2) 0 0;
        font-weight: 500;
      }
      .members {
        display: flex;
        flex-direction: column;
      }
      .group .field-hint {
        margin-top: calc(-1 * var(--rs-space-2));
      }
      .delete-row {
        display: flex;
        justify-content: flex-end;
      }
      .draft-note {
        margin: 0;
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }
      .group .rs-alert {
        margin: 0;
      }
      ha-textfield,
      ha-select {
        width: 100%;
      }
    `]}render(){let e=this.hass.language,t=this.compressorGroups;return v`
      ${t.map((e,t)=>this._renderGroup(e,t))}
      <div class="settings-section ${t.length?``:`first`}">
        <rs-list-row
          clickable
          plain-icon
          variant="primary"
          icon="mdi:plus"
          .heading=${D(`compressor.add_group`,e)}
          .secondary=${t.length?``:D(`compressor.no_groups`,e)}
          @row-click=${this._addGroup}
        ></rs-list-row>
      </div>
    `}_renderGroup(e,t){let n=this.hass.language,r=e.name||`#${t+1}`;return v`
      <section class="settings-section group ${t===0?`first`:``}" aria-label=${r}>
        ${this._renderProblem(e)}
        <ha-textfield
          .value=${e.name}
          .label=${D(`compressor.group_name`,n)}
          @change=${e=>{let n=e.target.value;this._updateGroup(t,`name`,n)}}
        ></ha-textfield>

        <span class="field-label">${D(`compressor.members`,n)}</span>
        ${e.members.length>0?v`<div class="members">
                ${e.members.map(e=>this._renderMember(e,t))}
              </div>`:b}
        <ha-entity-picker
          .hass=${this.hass}
          .value=${``}
          .includeDomains=${[`climate`]}
          .entityFilter=${this._memberFilter}
          @value-changed=${e=>{let n=e.detail?.value??``;if(!n)return;let r=[...this.compressorGroups];r[t]={...r[t],members:[...r[t].members,n]},this._fireGroups(r);let i=e.target;i&&(i.value=``)}}
        ></ha-entity-picker>
        <span class="field-hint">${D(`compressor.members_hint`,n)}</span>

        <div class="threshold-grid">
          <rs-number-field
            .label=${D(`compressor.min_run`,n)}
            .suffix=${D(`compressor.min_run_suffix`,n)}
            .hint=${D(`compressor.min_run_hint`,n)}
            .min=${1}
            .max=${60}
            .value=${e.min_run_minutes}
            @value-changed=${e=>this._updateGroup(t,`min_run_minutes`,e.detail.value)}
          ></rs-number-field>
          <rs-number-field
            .label=${D(`compressor.min_off`,n)}
            .suffix=${D(`compressor.min_off_suffix`,n)}
            .hint=${D(`compressor.min_off_hint`,n)}
            .min=${1}
            .max=${30}
            .value=${e.min_off_minutes}
            @value-changed=${e=>this._updateGroup(t,`min_off_minutes`,e.detail.value)}
          ></rs-number-field>
        </div>

        <span class="field-label">${D(`compressor.master_entity`,n)}</span>
        <ha-entity-picker
          .hass=${this.hass}
          .value=${e.master_entity||``}
          .includeDomains=${[`climate`]}
          .entityFilter=${this._masterFilter}
          @value-changed=${e=>{this._updateGroup(t,`master_entity`,e.detail?.value??``)}}
        ></ha-entity-picker>
        <span class="field-hint">${D(`compressor.master_entity_hint`,n)}</span>

        <rs-list-row
          switch
          wrap
          .heading=${D(`compressor.enforce_uniform_mode`,n)}
          .secondary=${D(`compressor.enforce_uniform_mode_hint`,n)}
          .checked=${e.enforce_uniform_mode||!1}
          @toggle-changed=${e=>{this._updateGroup(t,`enforce_uniform_mode`,e.detail)}}
        ></rs-list-row>

        ${e.master_entity||e.enforce_uniform_mode?v`
                <ha-select
                  .label=${D(`compressor.conflict_resolution`,n)}
                  .value=${e.conflict_resolution||`heating_priority`}
                  .options=${[{value:`heating_priority`,label:D(`compressor.conflict_heating_priority`,n)},{value:`cooling_priority`,label:D(`compressor.conflict_cooling_priority`,n)},{value:`majority`,label:D(`compressor.conflict_majority`,n)},{value:`outdoor_temp`,label:D(`compressor.conflict_outdoor_temp`,n)}]}
                  @selected=${e=>{let n=R(e);n&&this._updateGroup(t,`conflict_resolution`,n)}}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                >
                </ha-select>
                <span class="field-hint">
                  ${D(`compressor.conflict_resolution_hint`,n)}
                </span>
              `:b}

        <ha-entity-picker
          .hass=${this.hass}
          .value=${e.action_script||``}
          .includeDomains=${[`script`]}
          .label=${D(`compressor.action_script`,n)}
          @value-changed=${e=>{this._updateGroup(t,`action_script`,e.detail?.value??``)}}
        ></ha-entity-picker>
        <span class="field-hint">${D(`compressor.action_script_hint`,n)}</span>

        <div class="delete-row">
          <rs-confirm-button
            destructive
            icon="mdi:delete-outline"
            .label=${D(`compressor.delete`,n)}
            .accessibleLabel=${`${D(`compressor.delete`,n)}: ${r}`}
            .confirmMessage=${D(`compressor.delete_confirm`,n).replace(`{name}`,r)}
            @confirmed=${()=>{this._fireGroups(this.compressorGroups.filter((e,n)=>n!==t))}}
          ></rs-confirm-button>
        </div>
      </section>
    `}_renderMember(e,t){let n=this.hass.language,r=this.hass.states[e],i=r?.attributes?.friendly_name||e,a=this.hass.entities[e]?.area_id,o=a?this.hass.areas[a]?.name:void 0;return v`
      <rs-list-row
        icon=${r?.attributes?.icon||`mdi:air-conditioner`}
        .heading=${i}
        .secondary=${r?o??``:D(`detail.devices.unavailable`,n)}
      >
        <rs-icon-button
          slot="end"
          icon="mdi:close"
          .label=${D(`common.remove_named`,n,{name:i})}
          @click=${()=>{let n=[...this.compressorGroups];n[t]={...n[t],members:n[t].members.filter(t=>t!==e)},this._fireGroups(n)}}
        ></rs-icon-button>
      </rs-list-row>
    `}_renderProblem(e){let t=Eo(e,this.compressorGroups);if(!t)return b;let n=this.hass.language;return t===`compressor.draft_no_members`?v`<p class="draft-note">${D(t,n)}</p>`:v`<p class="rs-alert" role="alert">
      ${D(`settings.save_error`,n,{error:D(t,n)})}
    </p>`}_updateGroup(e,t,n){let r=[...this.compressorGroups];r[e]={...r[e],[t]:n},this._fireGroups(r)}_addGroup(){this._fireGroups([...this.compressorGroups,{id:self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:``,members:[],min_run_minutes:15,min_off_minutes:5,master_entity:``,conflict_resolution:`heating_priority`,action_script:``,enforce_uniform_mode:!1}])}_fireGroups(e){this._fire(`compressorGroups`,e)}};I([w({attribute:!1})],Do.prototype,`hass`,void 0),I([w({type:Array})],Do.prototype,`compressorGroups`,void 0),Do=I([C(`rs-settings-compressor`)],Do),S(),E(),L();var Oo=`__keep__`,ko=class extends q{constructor(...e){super(...e),this.coilDryEnabled=!1,this.coilDryMinutes=20,this.coilDryMode=`fan_only`,this.coilDryFanMode=`low`,this.coilDryMinCoolingMinutes=10,this.coilDryDrainMinutes=0,this.availableFanModes=[]}_numberField(e,t,n,r,i,a,o){let s=this.hass.language;return v`
      <rs-number-field
        .label=${D(n,s)}
        .suffix=${D(r,s)}
        .hint=${D(i,s)}
        .min=${a}
        .max=${o}
        .value=${t}
        @value-changed=${t=>this._fire(e,t.detail.value)}
      ></rs-number-field>
    `}render(){let e=this.hass.language,t=this.availableFanModes.length?this.availableFanModes:[`low`,`medium`,`high`].map(e=>({value:e,label:Ii(this.hass,e)}));return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`coil_dry.switch`,e)}
          .secondary=${D(`coil_dry.hint`,e)}
          .checked=${this.coilDryEnabled}
          @toggle-changed=${e=>this._fire(`coilDryEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.coilDryEnabled?v`
              <div class="settings-section">
                <div class="threshold-grid">
                  ${this._numberField(`coilDryMinutes`,this.coilDryMinutes,`coil_dry.duration_label`,`coil_dry.duration_suffix`,`coil_dry.duration_hint`,1,60)}
                  ${this._numberField(`coilDryMinCoolingMinutes`,this.coilDryMinCoolingMinutes,`coil_dry.min_cooling_label`,`coil_dry.min_cooling_suffix`,`coil_dry.min_cooling_hint`,1,240)}
                  ${this._numberField(`coilDryDrainMinutes`,this.coilDryDrainMinutes,`coil_dry.drain_label`,`coil_dry.drain_suffix`,`coil_dry.drain_hint`,0,15)}
                </div>
              </div>

              <div class="settings-section stack">
                <div class="threshold-field">
                  <ha-select
                    .label=${D(`coil_dry.fan_mode_label`,e)}
                    .value=${this.coilDryFanMode===``?Oo:this.coilDryFanMode}
                    .options=${[{value:Oo,label:D(`coil_dry.fan_mode_keep`,e)},...t]}
                    @selected=${e=>{let t=R(e),n=this.coilDryFanMode===``?Oo:this.coilDryFanMode;t&&t!==n&&this._fire(`coilDryFanMode`,t===Oo?``:t)}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  >
                    <ha-list-item value="${Oo}"
                      >${D(`coil_dry.fan_mode_keep`,e)}</ha-list-item
                    >
                    ${t.map(e=>v`<ha-list-item value=${e.value}>${e.label}</ha-list-item>`)}
                  </ha-select>
                  <span class="field-hint">${D(`coil_dry.fan_mode_hint`,e)}</span>
                </div>

                <div>
                  <span class="field-label">${D(`coil_dry.mode_label`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${D(`coil_dry.mode_label`,e)}
                    .options=${[{value:`fan_only`,label:D(`coil_dry.mode_fan_only`,e)},{value:`dry`,label:D(`coil_dry.mode_dry`,e)}]}
                    .value=${this.coilDryMode}
                    @value-changed=${e=>{let t=e.detail.value;t&&t!==this.coilDryMode&&this._fire(`coilDryMode`,t)}}
                  ></rs-segmented>
                  ${this.coilDryMode===`dry`?v`<span class="field-hint warning"
                          >${D(`coil_dry.mode_dry_warning`,e)}</span
                        >`:b}
                </div>
              </div>
            `:b}
    `}static{this.styles=[q.settingsBaseStyles,l`
      .field-hint.warning {
        color: var(--rs-warn-text);
      }
    `]}};I([w({attribute:!1})],ko.prototype,`hass`,void 0),I([w({type:Boolean})],ko.prototype,`coilDryEnabled`,void 0),I([w({type:Number})],ko.prototype,`coilDryMinutes`,void 0),I([w({type:String})],ko.prototype,`coilDryMode`,void 0),I([w({type:String})],ko.prototype,`coilDryFanMode`,void 0),I([w({type:Number})],ko.prototype,`coilDryMinCoolingMinutes`,void 0),I([w({type:Number})],ko.prototype,`coilDryDrainMinutes`,void 0),I([w({attribute:!1})],ko.prototype,`availableFanModes`,void 0),ko=I([C(`rs-settings-coil-dry`)],ko),S(),E(),L();var Ao=[{f_rsi:.65,key:`mold.insulation_poor`},{f_rsi:.8,key:`mold.insulation_standard`},{f_rsi:.9,key:`mold.insulation_good`}],jo=class extends q{constructor(...e){super(...e),this.moldDetectionEnabled=!1,this.moldHumidityThreshold=70,this.moldFRsi=.8,this.moldSustainedMinutes=30,this.moldPreventionEnabled=!1,this.moldPreventionIntensity=`medium`}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`mold.detection`,e)}
          .secondary=${D(`mold.detection_desc`,e)}
          .checked=${this.moldDetectionEnabled}
          @toggle-changed=${e=>this._fire(`moldDetectionEnabled`,e.detail)}
        ></rs-list-row>
        ${this.moldDetectionEnabled?v`
                <div class="threshold-grid sub">
                  <rs-number-field
                    .label=${D(`mold.threshold`,e)}
                    suffix="%"
                    .hint=${D(`mold.threshold_hint`,e)}
                    .min=${50}
                    .max=${90}
                    .value=${this.moldHumidityThreshold}
                    @value-changed=${e=>this._fire(`moldHumidityThreshold`,e.detail.value)}
                  ></rs-number-field>
                  <rs-number-field
                    .label=${D(`mold.sustained`,e)}
                    suffix="min"
                    .hint=${D(`mold.sustained_hint`,e)}
                    .min=${5}
                    .max=${120}
                    .value=${this.moldSustainedMinutes}
                    @value-changed=${e=>this._fire(`moldSustainedMinutes`,e.detail.value)}
                  ></rs-number-field>
                </div>
              `:b}
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${D(`mold.prevention`,e)}
          .secondary=${D(`mold.prevention_desc`,e)}
          .checked=${this.moldPreventionEnabled}
          @toggle-changed=${e=>this._fire(`moldPreventionEnabled`,e.detail)}
        ></rs-list-row>
        ${this.moldPreventionEnabled?v`
                <div class="sub">
                  <span class="field-label">${D(`mold.intensity`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${D(`mold.intensity`,e)}
                    .options=${[`light`,`medium`,`strong`].map((t,n)=>({value:t,label:D(`mold.intensity_${t}`,e,{delta:k(N(n+1,this.hass),0,1),unit:j(this.hass)})}))}
                    .value=${this.moldPreventionIntensity}
                    @value-changed=${e=>{let t=e.detail.value;t&&t!==this.moldPreventionIntensity&&this._fire(`moldPreventionIntensity`,t)}}
                  ></rs-segmented>
                  <span class="field-hint">${D(`mold.intensity_hint`,e)}</span>
                </div>
              `:b}
      </div>

      ${this.moldDetectionEnabled||this.moldPreventionEnabled?v`
              <div class="settings-section">
                <div>
                  <span class="field-label">${D(`mold.insulation`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${D(`mold.insulation`,e)}
                    .options=${Ao.map(t=>({value:String(t.f_rsi),label:D(t.key,e)}))}
                    .value=${this._insulationValue()}
                    @value-changed=${e=>{let t=parseFloat(e.detail.value);!isNaN(t)&&t!==this.moldFRsi&&this._fire(`moldFRsi`,t)}}
                  ></rs-segmented>
                  <span class="field-hint">${D(`mold.insulation_hint`,e)}</span>
                </div>
              </div>
            `:b}
    `}_insulationValue(){let e=Ao.reduce((e,t)=>Math.abs(t.f_rsi-this.moldFRsi)<Math.abs(e.f_rsi-this.moldFRsi)?t:e);return String(e.f_rsi)}static{this.styles=[q.settingsBaseStyles,l`
      .sub {
        margin-top: var(--rs-space-3);
      }
    `]}};I([w({attribute:!1})],jo.prototype,`hass`,void 0),I([w({type:Boolean})],jo.prototype,`moldDetectionEnabled`,void 0),I([w({type:Number})],jo.prototype,`moldHumidityThreshold`,void 0),I([w({type:Number})],jo.prototype,`moldFRsi`,void 0),I([w({type:Number})],jo.prototype,`moldSustainedMinutes`,void 0),I([w({type:Boolean})],jo.prototype,`moldPreventionEnabled`,void 0),I([w({type:String})],jo.prototype,`moldPreventionIntensity`,void 0),jo=I([C(`rs-settings-mold`)],jo);function Mo(e){return e.replace(/\u00df/g,`ss`).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/['’]+/g,``).toLowerCase().replace(/[^a-z0-9]+/g,`_`).replace(/^_+|_+$/g,``)}function No(e,t){let n=e.states[t]?.attributes?.friendly_name;if(typeof n==`string`&&n)return n;let r=t.replace(/^notify\./,``),i=r.match(/^mobile_app_(.+)$/)?.[1];if(i)for(let t of Object.values(e.devices??{})){let e=t.name_by_user||t.name;if(e&&Mo(e)===i)return e}return r}function Po(e){return/^notify\.mobile_app_/.test(e)?`mdi:cellphone`:`mdi:bell-outline`}S(),E(),L();var Fo=class extends q{constructor(...e){super(...e),this.notificationsEnabled=!0,this.notificationTargets=[],this.notificationCooldown=60,this.moldDetectionEnabled=!1,this.moldPreventionEnabled=!1,this.moldPreventionNotify=!1}render(){let e=this.hass.language;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`notifications.enabled`,e)}
          .secondary=${D(`notifications.enabled_hint`,e)}
          .checked=${this.notificationsEnabled}
          @toggle-changed=${e=>this._fire(`moldNotificationsEnabled`,e.detail)}
        ></rs-list-row>
        ${this.notificationsEnabled&&!this.moldDetectionEnabled?this._renderMoldOff():b}
      </div>

      ${this.notificationsEnabled?v`
              <div class="settings-section stack">
                <div>
                  <h3 class="section-title">${D(`notifications.recipients`,e)}</h3>
                  <p class="note">${D(`notifications.desc`,e)}</p>
                </div>
                ${this.notificationTargets.length?v`<div class="target-list">
                        ${this.notificationTargets.map((e,t)=>this._renderTarget(e,t))}
                      </div>`:b}
                <div>
                  <ha-entity-picker
                    .hass=${this.hass}
                    .value=${``}
                    .includeDomains=${[`notify`]}
                    .entityFilter=${e=>!this.notificationTargets.some(t=>t.entity_id===e.entity_id)}
                    .label=${D(`notifications.add_target_label`,e)}
                    allow-custom-entity
                    @value-changed=${e=>{let t=e.detail?.value??``;if(!t)return;this._fire(`moldNotificationTargets`,[...this.notificationTargets,{entity_id:t,person_entity:``,notify_when:`always`}]);let n=e.target;n&&(n.value=``)}}
                  ></ha-entity-picker>
                  <span class="field-hint">${D(`notifications.add_target_hint`,e)}</span>
                </div>
              </div>

              <div class="settings-section">
                <div class="threshold-grid">
                  <rs-number-field
                    .label=${D(`notifications.cooldown`,e)}
                    suffix="min"
                    .hint=${D(`notifications.cooldown_hint`,e)}
                    .min=${10}
                    .max=${1440}
                    .value=${this.notificationCooldown}
                    @value-changed=${e=>this._fire(`moldNotificationCooldown`,e.detail.value)}
                  ></rs-number-field>
                </div>

                ${this.moldPreventionEnabled?v`
                        <rs-list-row
                          class="prevention-row"
                          switch
                          wrap
                          .heading=${D(`notifications.mold_prevention_notify`,e)}
                          .secondary=${D(`notifications.mold_prevention_notify_hint`,e)}
                          .checked=${this.moldPreventionNotify}
                          @toggle-changed=${e=>this._fire(`moldPreventionNotify`,e.detail)}
                        ></rs-list-row>
                      `:b}
              </div>
            `:b}
    `}_renderTarget(e,t){let n=this.hass.language,r=e.entity_id?No(this.hass,e.entity_id):D(`notifications.target_unnamed`,n),i=e.notify_when===`home_only`,a=e=>{let n=[...this.notificationTargets];n[t]={...n[t],...e},this._fire(`moldNotificationTargets`,n)};return v`<div class="target">
      <div class="target-head">
        <ha-icon .icon=${Po(e.entity_id)} aria-hidden="true"></ha-icon>
        <div class="target-name">
          <span>${r}</span>
          ${e.entity_id&&r!==e.entity_id.replace(/^notify\./,``)?v`<small>${e.entity_id}</small>`:b}
        </div>
        <rs-icon-button
          size="sm"
          icon="mdi:close"
          .label=${D(`common.remove_named`,n,{name:r})}
          @click=${()=>this._fire(`moldNotificationTargets`,this.notificationTargets.filter((e,n)=>n!==t))}
        ></rs-icon-button>
      </div>
      <rs-segmented
        wrap
        size="sm"
        .label=${D(`notifications.target_when_label`,n,{name:r})}
        .options=${[{value:`always`,label:D(`notifications.target_when_always`,n)},{value:`home_only`,label:D(`notifications.target_when_home`,n)}]}
        .value=${i?`home_only`:`always`}
        @value-changed=${t=>{let n=t.detail.value;n&&n!==e.notify_when&&a({notify_when:n})}}
      ></rs-segmented>
      ${i?v`<div>
              <ha-entity-picker
                .hass=${this.hass}
                .value=${e.person_entity}
                .includeDomains=${[`person`]}
                .label=${D(`notifications.target_person`,n)}
                @value-changed=${e=>a({person_entity:e.detail?.value??``})}
              ></ha-entity-picker>
              ${e.person_entity?b:v`<span class="field-hint"
                      >${D(`notifications.target_person_missing`,n)}</span
                    >`}
            </div>`:b}
    </div>`}_renderMoldOff(){let e=this.hass.language;return v`<div class="mold-off">
      <p class="hint">
        ${D(this.moldPreventionEnabled&&this.moldPreventionNotify?`notifications.mold_off_prevention`:`notifications.mold_off`,e)}
      </p>
      <rs-list-row
        href="/thermalaccountant/settings/mold"
        chevron
        icon="mdi:water-alert"
        .heading=${D(`mold.title`,e)}
        @click=${this._onMoldClick}
      ></rs-list-row>
    </div>`}_onMoldClick(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this.dispatchEvent(new CustomEvent(`settings-category-changed`,{detail:{category:`mold`},bubbles:!0,composed:!0})))}static{this.styles=[q.settingsBaseStyles,l`
      .hint {
        color: var(--secondary-text-color);
        font-size: 13px;
        margin: 0 0 var(--rs-space-3);
        line-height: 1.5;
      }
      .mold-off {
        margin-top: var(--rs-space-3);
      }
      .mold-off .hint {
        margin-bottom: var(--rs-space-1);
      }
      .prevention-row {
        margin-top: var(--rs-space-2);
      }

      .target-list {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
      }
      .target {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        padding: var(--rs-space-2) var(--rs-space-2) var(--rs-space-3) var(--rs-space-3);
        border-radius: var(--rs-radius);
        background: var(--rs-fill);
      }
      .target-head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        --mdc-icon-size: 20px;
      }
      .target-head ha-icon {
        color: var(--secondary-text-color);
        flex: none;
      }
      .target-name {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .target-name span {
        font-size: var(--rs-font-md);
        font-weight: 500;
        overflow-wrap: anywhere;
      }
      .target-name small {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
        overflow-wrap: anywhere;
      }
      .target > rs-segmented,
      .target > div:last-child:not(.target-head) {
        margin-right: var(--rs-space-1);
      }
    `]}};I([w({attribute:!1})],Fo.prototype,`hass`,void 0),I([w({type:Boolean})],Fo.prototype,`notificationsEnabled`,void 0),I([w({type:Array})],Fo.prototype,`notificationTargets`,void 0),I([w({type:Number})],Fo.prototype,`notificationCooldown`,void 0),I([w({type:Boolean})],Fo.prototype,`moldDetectionEnabled`,void 0),I([w({type:Boolean})],Fo.prototype,`moldPreventionEnabled`,void 0),I([w({type:Boolean})],Fo.prototype,`moldPreventionNotify`,void 0),Fo=I([C(`rs-settings-notifications`)],Fo),S(),E(),L();var Io={outdoor:`settings.learning_state.outdoor`,paused:`settings.learning_state.paused`,waiting:`settings.learning_state.waiting`,no_data:`settings.learning_state.no_data`,learning:`settings.learning_state.learning`,ready:`settings.learning_state.ready`,managed:`settings.learning_state.managed`,simple:`settings.learning_state.simple`},Lo=class extends q{constructor(...e){super(...e),this.rooms={},this.learningDisabledRooms=[],this.controlMode=`rhc`,this._boosted={},this._boostTarget=null,this._boostBusy=!1,this._boostError=``,this._boostLearning=async()=>{let e=this._boostTarget;if(!e)return;let t=this.hass.language;this._boostBusy=!0,this._boostError=``;try{let n=await this.hass.callWS({type:`thermalaccountant/model/boost_learning`,area_id:e.areaId});this._boosted={...this._boosted,[e.areaId]:n.n_observations},this._boostTarget=null,$i(this,D(`settings.boost_done`,t,{room:e.name}),t)}catch(e){this._boostError=B(e,D(`error.unknown`,t),t)}finally{this._boostBusy=!1}}}render(){let e=this.hass.language,t=Object.entries(this.rooms).map(([e,t])=>({areaId:e,config:t,name:t.display_name||this.hass.areas?.[e]?.name||e})).sort((e,t)=>e.name.localeCompare(t.name)),n=wn(this.rooms),r=this.learningDisabledRooms.filter(e=>n.includes(e)).length,i=n.length===0||r<n.length;return v`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${D(`settings.learning_switch`,e)}
          .secondary=${D(`settings.learning_hint`,e)}
          .checked=${i}
          @toggle-changed=${e=>this._fire(`learningDisabledRooms`,e.detail?[]:n)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <h3 class="section-title">
          ${D(`settings.learning_rooms`,e)}${r>0?` · ${r} ${D(r===1?`settings.learning_room_paused`:`settings.learning_rooms_paused`,e)}`:b}
        </h3>
        ${t.length?t.map(e=>this._renderRoom(e.areaId,e.name,e.config)):v`<p class="note">${D(`settings.summary.learning_no_rooms`,e)}</p>`}
      </div>

      <div class="settings-section">
        <span class="field-label">${D(`settings.boost_title`,e)}</span>
        <p class="note">
          ${D(`settings.boost_hint`,e)}
          <a href="/thermalaccountant/settings/reset">${D(`settings.reset_title`,e)}</a>
        </p>
      </div>

      <rs-confirm-dialog
        .open=${this._boostTarget!==null}
        icon="mdi:school-outline"
        .heading=${this._boostTarget?D(`settings.boost_room`,e,{room:this._boostTarget.name}):``}
        .message=${D(`settings.boost_confirm`,e)}
        .confirmLabel=${D(`settings.boost_title`,e)}
        .destructive=${!1}
        .busy=${this._boostBusy}
        .error=${this._boostError}
        @cancel=${()=>{this._boostTarget=null,this._boostError=``}}
        @confirm=${this._boostLearning}
      ></rs-confirm-dialog>
    `}_renderRoom(e,t,n){let r=this.hass.language,i=this.learningDisabledRooms.includes(e),a=Tn(n,i,this.controlMode),o=A(Math.round((n.live?.confidence??0)*100)),s=D(Io[a],r,{confidence:o}),c=i?null:En(n.live?.boost_applied_at??this._boosted[e],n.live?.n_observations),l=c==null?b:v`<span slot="secondary" class="boost"
            >${D(`learning.boost_active`,r,{time:jt(c*60,r)})}</span
          >`;if(a===`outdoor`)return v`<rs-list-row .heading=${t} .secondary=${s}></rs-list-row>`;let u=(a===`learning`||a===`ready`||a===`managed`||a===`simple`)&&c==null;return v`<rs-list-row
      switch
      .heading=${t}
      .secondary=${s}
      .checked=${!i}
      @toggle-changed=${t=>{let n=new Set(this.learningDisabledRooms);t.detail?n.delete(e):n.add(e),this._fire(`learningDisabledRooms`,[...n])}}
    >
      ${l}
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:school-outline"
        .label=${D(`settings.boost_room`,r,{room:t})}
        .disabled=${!u}
        @click=${()=>{u&&(this._boostError=``,this._boostTarget={areaId:e,name:t})}}
      ></rs-icon-button>
    </rs-list-row>`}static{this.styles=[q.settingsBaseStyles,l`
      .boost {
        display: block;
        color: var(--primary-color);
      }

      .note a {
        color: var(--primary-color);
      }

      .note a:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
        border-radius: 2px;
      }
    `]}};I([w({attribute:!1})],Lo.prototype,`hass`,void 0),I([w({attribute:!1})],Lo.prototype,`rooms`,void 0),I([w({type:Array})],Lo.prototype,`learningDisabledRooms`,void 0),I([w({type:String})],Lo.prototype,`controlMode`,void 0),I([T()],Lo.prototype,`_boosted`,void 0),I([T()],Lo.prototype,`_boostTarget`,void 0),I([T()],Lo.prototype,`_boostBusy`,void 0),I([T()],Lo.prototype,`_boostError`,void 0),Lo=I([C(`rs-settings-learning`)],Lo),S(),E(),L();var Ro={l1:`settings.model_level_1`,l2:`settings.model_level_2`,agg:`settings.model_level_3`,src:`settings.model_level_3_src`,joint:`settings.model_level_6`},zo=class extends q{constructor(...e){super(...e),this.rooms={},this.modelComplexity=3,this._ladders={},this._loading=!1,this._error=``}firstUpdated(){this._fetch()}async _fetch(){this._loading=!0,this._error=``;try{let e=await this.hass.callWS({type:`thermalaccountant/model/ladder`});this._ladders=e.rooms??{}}catch(e){this._error=B(e,D(`error.unknown`,this.hass.language),this.hass.language)}finally{this._loading=!1}}async _setRoomCeiling(e,t){let n=this.hass.language,r=t===``?null:Number(t);try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e,model_complexity_max:r}),$i(this,D(`settings.model_override_saved`,n),n)}catch(e){$i(this,B(e,D(`error.unknown`,n),n),n)}this._fetch()}render(){let e=this.hass.language,t=Object.keys(this._ladders),n=e=>this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e,r=`settings.model_ceiling_hint_${this.modelComplexity}`;return v`
      <div class="settings-section first">
        <span class="field-label">${D(`settings.model_ceiling`,e)}</span>
        <rs-segmented
          .label=${D(`settings.model_ceiling`,e)}
          .options=${[{value:`1`,label:D(`settings.model_level_1`,e),icon:`mdi:speedometer-slow`},{value:`2`,label:D(`settings.model_level_2`,e),icon:`mdi:speedometer-medium`},{value:`3`,label:D(`settings.model_level_3`,e),icon:`mdi:speedometer`},{value:`4`,label:D(`settings.model_level_4`,e),icon:`mdi:wall`},{value:`5`,label:D(`settings.model_level_5`,e),icon:`mdi:heat-wave`},{value:`6`,label:D(`settings.model_level_6`,e),icon:`mdi:home-group`},{value:`7`,label:D(`settings.model_level_7`,e),icon:`mdi:weather-windy`}]}
          .value=${String(this.modelComplexity)}
          @value-changed=${e=>this._fire(`modelComplexity`,Number(e.detail.value))}
        ></rs-segmented>
        <p class="hint">${D(r,e)}</p>
        <p class="hint">${D(`settings.model_auto_hint`,e)}</p>
      </div>

      ${this._error?v`<div class="settings-section"><p class="hint error">${this._error}</p></div>`:b}
      ${t.length===0?v`<div class="settings-section">
              <p class="hint">
                ${this._loading?D(`settings.model_loading`,e):D(`settings.model_none`,e)}
              </p>
            </div>`:v`
              <div class="settings-section">
                ${Object.entries(this._ladders).map(([t,r])=>{let i=this.rooms[t],a=r.levels.filter(e=>e.status!==`not built`),o=e=>{let t=r.levels.find(t=>t.id===e);return t&&t.level===7?`settings.model_level_7`:t&&t.level===5?`settings.model_level_5`:t&&t.level===4?`settings.model_level_4`:Ro[e]??`settings.model_level_3`};return v`
                    <div class="ladder-room">
                      <div class="ladder-room-head">
                        <span class="ladder-name">${n(t)}</span>
                        <span class="ladder-served">
                          ${D(`settings.model_serving`,e)}:
                          <strong>${D(o(r.served),e)}</strong>
                          ${r.joint_served?v`<strong> + ${D(`settings.model_level_6`,e)}</strong>`:b}
                          ${r.best_fit&&r.best_fit!==r.served?v`<span class="ladder-best"
                                  >· ${D(`settings.model_best`,e)}:
                                  ${D(o(r.best_fit),e)}</span
                                >`:b}
                        </span>
                        <select
                          aria-label=${D(`settings.model_override`,e)}
                          @change=${e=>this._setRoomCeiling(t,e.target.value)}
                        >
                          <option value="" ?selected=${i?.model_complexity_max==null}>
                            ${D(`settings.model_override_auto`,e)}
                          </option>
                          ${[1,2,3,4,5,6,7].map(t=>v`<option
                                value=${String(t)}
                                ?selected=${i?.model_complexity_max===t}
                              >
                                ${D(`settings.model_level_${t}`,e)}
                              </option>`)}
                        </select>
                      </div>
                      ${a.length===0?v`<p class="hint">${D(`settings.model_none`,e)}</p>`:v`
                              <table class="ladder-table">
                                <thead>
                                  <tr>
                                    <th>${D(`settings.model_level`,e)}</th>
                                    <th>${D(`settings.model_channels`,e)}</th>
                                    <th class="num">${D(`settings.model_mae`,e)}</th>
                                    <th class="num">${D(`settings.model_r2`,e)}</th>
                                    <th class="num">${D(`settings.model_samples`,e)}</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  ${a.map(t=>this._row(t,r.served,e,r.joint_served))}
                                </tbody>
                              </table>
                            `}
                    </div>
                  `})}
                <rs-icon-button
                  icon="mdi:refresh"
                  size="sm"
                  .label=${D(`settings.model_refresh`,e)}
                  ?disabled=${this._loading}
                  @click=${()=>void this._fetch()}
                ></rs-icon-button>
              </div>
            `}
    `}_row(e,t,n,r=!1){let i=e.innovation_ema_k==null?`–`:`${e.innovation_ema_k.toFixed(3)} K`,a=e.r2==null?`–`:`${Math.round(e.r2*100)} %`,o=`settings.model_status_${e.status.replace(/ /g,`_`)}`,s=e.id===t||e.id===`joint`&&r;return v`
      <tr class=${s?`serving`:``}>
        <td>
          ${D(Ro[e.id]??`settings.model_level_3`,n)}
          <span class="ladder-status">${D(o,n)}</span>
        </td>
        <td class="ladder-channels">${e.rc} · ${e.channels.join(`, `)}</td>
        <td class="num">${i}</td>
        <td class="num">${a}</td>
        <td class="num">${e.n_updates}</td>
      </tr>
    `}static{this.styles=[q.settingsBaseStyles,l`
      .ladder-room {
        border-top: 1px solid var(--divider-color);
        padding: var(--rs-space-3) 0;
      }
      .ladder-room:first-of-type {
        border-top: none;
      }
      .ladder-room-head {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        flex-wrap: wrap;
      }
      .ladder-name {
        font-weight: 600;
      }
      .ladder-served {
        opacity: 0.9;
      }
      .ladder-best {
        opacity: 0.8;
      }
      .ladder-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.9em;
        margin-top: var(--rs-space-2);
      }
      .ladder-table th,
      .ladder-table td {
        text-align: left;
        padding: 2px var(--rs-space-2) 2px 0;
        vertical-align: top;
      }
      .ladder-table .num {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      .ladder-table tr.serving td {
        font-weight: 600;
      }
      .ladder-status {
        display: inline-block;
        margin-left: var(--rs-space-2);
        opacity: 0.7;
        font-size: 0.85em;
      }
      .ladder-channels {
        font-size: 0.85em;
        opacity: 0.8;
      }
      .hint.error {
        color: var(--error-color);
      }
    `]}};I([w({attribute:!1})],zo.prototype,`hass`,void 0),I([w({attribute:!1})],zo.prototype,`rooms`,void 0),I([w({type:Number})],zo.prototype,`modelComplexity`,void 0),I([T()],zo.prototype,`_ladders`,void 0),I([T()],zo.prototype,`_loading`,void 0),I([T()],zo.prototype,`_error`,void 0),zo=I([C(`rs-settings-model`)],zo),S(),E(),L();var Bo=class extends q{constructor(...e){super(...e),this.rooms={},this._resetSelectedRoom=``,this._error=``,this._resetAllModels=async()=>{this._error=``;try{z(this,`saving`),await this.hass.callWS({type:`thermalaccountant/thermal/reset_all`}),z(this,`saved`),this._resetSelectedRoom=``,$i(this,D(`settings.reset_all_done`,this.hass.language),this.hass.language)}catch(e){let t=this.hass.language;this._error=B(e,D(`error.unknown`,t),t),z(this,`error`)}}}render(){let e=this.hass.language,t=Object.keys(this.rooms).map(e=>({areaId:e,name:this._roomName(e)})).sort((e,t)=>e.name.localeCompare(t.name));return v`
      ${this._error?v`<p class="rs-alert" role="alert">${this._error}</p>`:b}
      <div class="settings-section first">
        <div class="reset-row">
          <div class="reset-text">
            <span class="label">${D(`settings.reset_all_label`,e)}</span>
            <span class="note">${D(`settings.reset_all_hint`,e)}</span>
          </div>
          <rs-confirm-button
            destructive
            icon="mdi:restart-alert"
            .label=${D(`settings.reset_all_btn`,e)}
            .confirmMessage=${D(`settings.reset_all_confirm`,e)}
            @confirmed=${this._resetAllModels}
          ></rs-confirm-button>
        </div>
      </div>

      <div class="settings-section">
        <div class="reset-text" style="margin-bottom: 12px">
          <span class="label">${D(`settings.reset_room_label`,e)}</span>
          <span class="note">${D(`settings.reset_room_hint`,e)}</span>
        </div>
        ${t.length>0?v`
                <div class="reset-room-row">
                  <ha-select
                    .value=${this._resetSelectedRoom}
                    .label=${D(`settings.reset_room_select`,e)}
                    .options=${t.map(e=>({value:e.areaId,label:e.name}))}
                    fixedMenuPosition
                    @selected=${e=>{this._resetSelectedRoom=R(e)}}
                    @closed=${e=>e.stopPropagation()}
                  >
                    ${t.map(e=>v`<ha-list-item value=${e.areaId}>${e.name}</ha-list-item>`)}
                  </ha-select>
                  ${this._resetSelectedRoom?v`<rs-icon-button
                          size="sm"
                          icon="mdi:close"
                          .label=${D(`common.clear_selection`,e)}
                          @click=${()=>{this._resetSelectedRoom=``}}
                        ></rs-icon-button>`:b}
                  <rs-confirm-button
                    destructive
                    icon="mdi:restart"
                    .label=${D(`settings.reset_btn`,e)}
                    .confirmMessage=${D(this._confirmKey(this._resetSelectedRoom),e)}
                    .disabled=${!this._resetSelectedRoom}
                    @confirmed=${()=>this._resetSelectedRoom&&this._resetRoomModel(this._resetSelectedRoom)}
                  ></rs-confirm-button>
                </div>
              `:v`<p class="hint">${D(`settings.reset_no_rooms`,e)}</p>`}
      </div>
    `}_historyOnly(e){let t=this.rooms[e];return t?!!t.is_outdoor||!t.temperature_sensor&&!t.devices?.length:!1}_confirmKey(e){return this._historyOnly(e)?this.rooms[e]?.is_outdoor?`settings.reset_room_confirm_history`:`settings.reset_room_confirm_no_model`:`settings.reset_room_confirm`}_roomName(e){return this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e}async _resetRoomModel(e){let t=this.hass.language;this._error=``;try{z(this,`saving`),await this.hass.callWS({type:`thermalaccountant/thermal/reset`,area_id:e}),z(this,`saved`),this._resetSelectedRoom=``;let n=this._historyOnly(e)?`settings.reset_done_history`:`settings.reset_done`;$i(this,D(n,t,{room:this._roomName(e)}),t)}catch(e){let t=this.hass.language;this._error=B(e,D(`error.unknown`,t),t),z(this,`error`)}}static{this.styles=[q.settingsBaseStyles,On,l`
      .hint {
        color: var(--secondary-text-color);
        font-size: 13px;
        margin: 0;
      }

      .reset-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
      }
      .reset-text {
        display: flex;
        flex-direction: column;
        gap: 4px;
        flex: 1;
        min-width: 0;
      }
      .label {
        font-size: var(--rs-font-md);
        font-weight: 500;
      }

      .reset-room-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
      }
      .reset-room-row ha-select {
        flex: 1 1 200px;
        min-width: 0;
      }

      @container (max-width: 520px) {
        .reset-row {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
      }
    `]}};I([w({attribute:!1})],Bo.prototype,`hass`,void 0),I([w({attribute:!1})],Bo.prototype,`rooms`,void 0),I([T()],Bo.prototype,`_resetSelectedRoom`,void 0),I([T()],Bo.prototype,`_error`,void 0),Bo=I([C(`rs-settings-reset`)],Bo),S(),E(),L();var Vo=class extends q{constructor(...e){super(...e),this.rooms=[],this._deleting=new Set,this._error=``}static{this.styles=[q.settingsBaseStyles,On,l`
      .orphan-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        min-height: 48px;
      }
      .orphan-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .orphan-name {
        overflow-wrap: anywhere;
        font-weight: 500;
      }
      .orphan-id {
        overflow-wrap: anywhere;
        font-size: 12px;
        color: var(--secondary-text-color);
      }
      rs-confirm-button {
        flex-shrink: 0;
      }
    `]}render(){let e=this.hass.language;return v`
      ${this._error?v`<p class="rs-alert" role="alert">${this._error}</p>`:``}
      ${this.rooms.map((t,n)=>v`
          <div class="settings-section ${n===0?`first`:``}">
            <div class="orphan-row">
              <div class="orphan-text">
                <span class="orphan-name">${t.display_name||t.area_id}</span>
                ${t.display_name?v`<span class="orphan-id">${t.area_id}</span>`:``}
              </div>
              <rs-confirm-button
                .label=${D(this._deleting.has(t.area_id)?`settings.orphans_deleting`:`settings.orphans_delete`,e)}
                .accessibleLabel=${`${D(`settings.orphans_delete`,e)}: ${t.display_name||t.area_id}`}
                .confirmMessage=${D(`settings.orphans_delete_confirm`,e).replace(`{name}`,t.display_name||t.area_id)}
                .disabled=${this._deleting.has(t.area_id)}
                destructive
                @confirmed=${()=>this._delete(t.area_id)}
              ></rs-confirm-button>
            </div>
          </div>
        `)}
      <div class="settings-section">
        <p class="note">${D(`settings.orphans_restore_hint`,e)}</p>
      </div>
    `}async _delete(e){if(!this._deleting.has(e)){this._deleting=new Set([...this._deleting,e]),z(this,`saving`),this._error=``;try{await this.hass.callWS({type:`thermalaccountant/rooms/delete`,area_id:e}),this._deleted(e)}catch(t){if(t?.code===`not_found`){this._deleted(e);return}console.debug(`[ThermalAccountant] delete room without area:`,t);let n=this.hass.language;this._error=B(t,D(`detail.delete_error`,n),n),z(this,`error`)}finally{let t=new Set(this._deleting);t.delete(e),this._deleting=t}}}_deleted(e){z(this,`saved`),this.dispatchEvent(new CustomEvent(`orphan-deleted`,{detail:e,bubbles:!0,composed:!0}))}};I([w({attribute:!1})],Vo.prototype,`hass`,void 0),I([w({attribute:!1})],Vo.prototype,`rooms`,void 0),I([T()],Vo.prototype,`_deleting`,void 0),I([T()],Vo.prototype,`_error`,void 0),Vo=I([C(`rs-settings-orphans`)],Vo),S(),E(),L();var Ho=[],Y=(e,t)=>({fields:[e],read:n=>({[e]:n??t}),write:t=>t[e]}),Uo=e=>e.moldNotificationTargets.filter(e=>e.entity_id);function Wo(e){let t=new Date(e*1e3),n=e=>String(e).padStart(2,`0`);return`${t.getFullYear()}-${n(t.getMonth()+1)}-${n(t.getDate())}T${n(t.getHours())}:${n(t.getMinutes())}`}var Go=[[`group_by_floor`,Y(`groupByFloor`,!1)],[`climate_control_active`,Y(`climateControlActive`,!0)],[`learning_disabled_rooms`,Y(`learningDisabledRooms`,[])],[`model_complexity`,Y(`modelComplexity`,3)],[`outdoor_temp_sensor`,Y(`outdoorTempSensor`,``)],[`outdoor_humidity_sensor`,Y(`outdoorHumiditySensor`,``)],[`outdoor_cooling_min`,Y(`outdoorCoolingMin`,16)],[`outdoor_heating_max`,Y(`outdoorHeatingMax`,22)],[`control_mode`,Y(`controlMode`,`rhc`)],[`weather_entity`,Y(`weatherEntity`,``)],[`weather_split_enabled`,Y(`weatherSplitEnabled`,!1)],[`forecast_temp_entity`,Y(`forecastTempEntity`,``)],[`forecast_cloud_entity`,Y(`forecastCloudEntity`,``)],[`forecast_humidity_entity`,Y(`forecastHumidityEntity`,``)],[`forecast_precipitation_entity`,Y(`forecastPrecipitationEntity`,``)],[`current_cloud_sensor`,Y(`currentCloudSensor`,``)],[`current_wind_sensor`,Y(`currentWindSensor`,``)],[`forecast_wind_entity`,Y(`forecastWindEntity`,``)],[`outdoor_unavailable_notify`,Y(`outdoorUnavailableNotify`,!0)],[`sensor_stale_minutes`,Y(`sensorStaleMinutes`,180)],[`temp_readout_window_min`,Y(`tempReadoutWindowMin`,5)],[`sensor_frozen_check_enabled`,Y(`sensorFrozenCheckEnabled`,!1)],[`sensor_frozen_minutes`,Y(`sensorFrozenMinutes`,30)],[`sensor_auto_calibrate_enabled`,Y(`sensorAutoCalibrateEnabled`,!0)],[`prediction_enabled`,Y(`predictionEnabled`,!0)],[`activity_log_enabled`,Y(`activityLogEnabled`,!1)],[`vacation_temp`,{...Y(`vacationTemp`,15),fields:[`vacationTemp`,`vacationActive`]}],[`vacation_until`,{fields:[`vacationActive`,`vacationUntil`],read:e=>{let t=typeof e==`number`?e:0,n=t>Date.now()/1e3;return{vacationActive:n,vacationUntil:n&&t<3250368e4?Wo(t):``}},write:e=>e.vacationActive?e.vacationUntil?new Date(e.vacationUntil).getTime()/1e3:xt:null}],[`presence_enabled`,Y(`presenceEnabled`,!1)],[`presence_persons`,{...Y(`presencePersons`,[]),write:e=>e.presencePersons.filter(e=>e)}],[`presence_away_action`,Y(`presenceAwayAction`,`eco`)],[`presence_clears_override`,Y(`presenceClearsOverride`,!1)],[`schedule_off_action`,Y(`scheduleOffAction`,`eco`)],[`valve_protection_enabled`,Y(`valveProtectionEnabled`,!1)],[`valve_protection_interval_days`,Y(`valveProtectionInterval`,7)],[`compressor_groups`,{fields:[`compressorGroups`],read:e=>{let t=e??[];return{compressorGroups:[...t,...Ho.filter(e=>!t.some(t=>t.id===e.id))]}},write:e=>{let t=e.compressorGroups;return t.filter(e=>Eo(e,t)===null)}}],[`coil_dry_enabled`,Y(`coilDryEnabled`,!1)],[`coil_dry_minutes`,Y(`coilDryMinutes`,20)],[`coil_dry_mode`,Y(`coilDryMode`,`fan_only`)],[`coil_dry_fan_mode`,Y(`coilDryFanMode`,`low`)],[`coil_dry_min_cooling_minutes`,Y(`coilDryMinCoolingMinutes`,10)],[`coil_dry_drain_minutes`,Y(`coilDryDrainMinutes`,0)],[`mold_detection_enabled`,Y(`moldDetectionEnabled`,!1)],[`mold_humidity_threshold`,Y(`moldHumidityThreshold`,70)],[`mold_f_rsi`,Y(`moldFRsi`,.8)],[`mold_sustained_minutes`,Y(`moldSustainedMinutes`,30)],[`mold_notification_cooldown`,Y(`moldNotificationCooldown`,60)],[`mold_notifications_enabled`,Y(`moldNotificationsEnabled`,!0)],[`mold_notification_targets`,{...Y(`moldNotificationTargets`,[]),write:Uo}],[`mold_prevention_enabled`,Y(`moldPreventionEnabled`,!1)],[`mold_prevention_intensity`,Y(`moldPreventionIntensity`,`medium`)],[`mold_prevention_notify_enabled`,Y(`moldPreventionNotify`,!1)],[`mold_prevention_notify_targets`,{fields:[`moldPreventionNotify`,`moldNotificationTargets`],write:e=>e.moldPreventionNotify?Uo(e):[]}],[`tou_enabled`,Y(`touEnabled`,!1)],[`tou_tier_source`,Y(`touTierSource`,`auto`)],[`tou_lookahead`,Y(`touLookahead`,`auto`)],[`tou_rate_entity`,Y(`touRateEntity`,``)],[`tou_period_entity`,Y(`touPeriodEntity`,``)],[`tou_next_change_entity`,Y(`touNextChangeEntity`,``)],[`tou_next_rate_entity`,Y(`touNextRateEntity`,``)],[`tou_next_period_entity`,Y(`touNextPeriodEntity`,``)],[`tou_next_change_tier`,Y(`touNextChangeTier`,``)],[`tou_calendar_entities`,Y(`touCalendarEntities`,[])],[`tou_rate_windows`,Y(`touRateWindows`,[])],[`tou_flag_entities`,Y(`touFlagEntities`,{})],[`tou_peak_threshold`,Y(`touPeakThreshold`,null)],[`tou_mid_threshold`,Y(`touMidThreshold`,null)],[`tou_ultra_threshold`,Y(`touUltraThreshold`,null)],[`tou_period_aliases`,Y(`touPeriodAliases`,{})],[`tou_heat_min`,Y(`touHeatMin`,17)],[`tou_heat_max`,Y(`touHeatMax`,28)],[`tou_cool_min`,Y(`touCoolMin`,18)],[`tou_cool_max`,Y(`touCoolMax`,30)],[`tou_swing`,Y(`touSwing`,3)],[`tou_min_savings_pct`,Y(`touMinSavingsPct`,0)],[`tou_price_weighting`,Y(`touPriceWeighting`,!0)],[`tou_arrive_solver`,Y(`touArriveSolver`,!0)],[`tou_cop_weighting`,Y(`touCopWeighting`,!1)],[`fuel_costs`,Y(`touFuelCosts`,{})],[`tou_extra_tiers`,Y(`touExtraTiers`,[])]],Ko=[...new Set(Go.flatMap(([,e])=>e.fields))],qo=(e,t)=>JSON.stringify(e)===JSON.stringify(t),Jo=5e3,X=class extends x{constructor(...e){super(...e),this.rooms={},this.roomsWithoutArea=[],this.touTierInfo=null,this.category=``,this.wide=!0,this._deletedOrphans=new Set,this._groupByFloor=!1,this._climateControlActive=!0,this._learningDisabledRooms=[],this._modelComplexity=3,this._outdoorTempSensor=``,this._touEnabled=!1,this._touTierSource=`auto`,this._touLookahead=`auto`,this._touRateEntity=``,this._touPeriodEntity=``,this._touNextChangeEntity=``,this._touNextRateEntity=``,this._touNextPeriodEntity=``,this._touNextChangeTier=``,this._touCalendarEntities=[],this._touRateWindows=[],this._touFlagEntities={},this._touPeakThreshold=null,this._touMidThreshold=null,this._touUltraThreshold=null,this._touPeriodAliases={},this._touHeatMin=17,this._touHeatMax=28,this._touCoolMin=18,this._touCoolMax=30,this._touSwing=3,this._touMinSavingsPct=0,this._touPriceWeighting=!0,this._touArriveSolver=!0,this._touCopWeighting=!1,this._touFuelCosts={},this._touExtraTiers=[],this._outdoorHumiditySensor=``,this._outdoorCoolingMin=16,this._outdoorHeatingMax=22,this._controlMode=`rhc`,this._weatherEntity=``,this._weatherSplitEnabled=!1,this._forecastTempEntity=``,this._forecastCloudEntity=``,this._forecastHumidityEntity=``,this._forecastPrecipitationEntity=``,this._currentCloudSensor=``,this._currentWindSensor=``,this._forecastWindEntity=``,this._outdoorUnavailableNotify=!0,this._sensorStaleMinutes=180,this._tempReadoutWindowMin=5,this._sensorFrozenCheckEnabled=!1,this._sensorFrozenMinutes=30,this._sensorAutoCalibrateEnabled=!0,this._predictionEnabled=!0,this._activityLogEnabled=!1,this._vacationActive=!1,this._vacationTemp=15,this._vacationUntil=``,this._presenceEnabled=!1,this._presencePersons=[],this._presenceAwayAction=`eco`,this._presenceClearsOverride=!1,this._scheduleOffAction=`eco`,this._valveProtectionEnabled=!1,this._valveProtectionInterval=7,this._moldDetectionEnabled=!1,this._moldHumidityThreshold=70,this._moldFRsi=.8,this._moldSustainedMinutes=30,this._moldNotificationCooldown=60,this._moldNotificationsEnabled=!0,this._moldNotificationTargets=[],this._moldPreventionEnabled=!1,this._moldPreventionIntensity=`medium`,this._moldPreventionNotify=!1,this._compressorGroups=[],this._coilDryEnabled=!1,this._coilDryMinutes=20,this._coilDryMode=`fan_only`,this._coilDryFanMode=`low`,this._coilDryMinCoolingMinutes=10,this._coilDryDrainMinutes=0,this._loaded=!1,this._loadFailed=!1,this._saveError=``,this._refreshing=!1,this._stored=null,this._dirty=new Map,this._revision=0,this._saving=0,this._saveEpoch=0}connectedCallback(){super.connectedCallback(),this._loadSettings(),this._refreshTimer=setInterval(()=>{document.hidden||this._refresh()},Jo)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._refreshTimer),this._refreshTimer=void 0,this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,this._doSave())}async _loadSettings(){this._loadFailed=!1;try{let e=await this.hass.callWS({type:`thermalaccountant/settings/get`});this._adopt(e.settings,{all:!0})}catch(e){console.debug(`[ThermalAccountant] loadSettings:`,e),this._loadFailed=!0}finally{this._loaded=!0}}async _refresh(){if(this._refreshing||this._saving||!this._loaded||this._loadFailed)return;let e=this._saveEpoch;this._refreshing=!0;try{let t=await this.hass.callWS({type:`thermalaccountant/settings/get`});e===this._saveEpoch&&!this._saving&&this._adopt(t.settings)}catch(e){console.debug(`[ThermalAccountant] refreshSettings:`,e)}finally{this._refreshing=!1}}_adopt(e,{all:t=!1,keep:n=new Set}={}){for(let[r,i]of Go)!i.read||n.has(r)||i.fields.some(e=>this._dirty.has(e))||!t&&this._stored&&qo(e[r],this._stored[r])||this._setFields(i.read(e[r]));this._stored=e}_fields(){let e=this;return Object.fromEntries(Ko.map(t=>[t,e[`_${t}`]]))}_setFields(e){let t=this;for(let[n,r]of Object.entries(e))t[`_${n}`]=r}willUpdate(e){if((e.has(`roomsWithoutArea`)||e.has(`_deletedOrphans`))&&this.category===`orphans`&&this._visibleOrphans().length===0&&(e.get(`roomsWithoutArea`)?.length||e.has(`_deletedOrphans`))&&this._selectCategory(``),e.has(`roomsWithoutArea`)&&this._deletedOrphans.size){let e=new Set(this.roomsWithoutArea.map(e=>e.area_id));this._deletedOrphans=new Set([...this._deletedOrphans].filter(t=>e.has(t)))}}updated(e){if(!e.has(`category`)||this.wide)return;let t=e.get(`category`);if(this.category&&lo(this.category,this._hasOrphans(),!1))window.scrollTo({top:0}),this.renderRoot.querySelector(`#page-title`)?.focus({preventScroll:!0});else if(t){let e=this.renderRoot.querySelector(`rs-list-row[data-id="${t}"]`);e?.scrollIntoView({block:`center`}),e?.focus()}}render(){let e=this.hass.language;if(!this._loaded)return v`<div class="loading">${D(`panel.loading`,e)}</div>`;if(this._loadFailed)return v`<ha-card class="load-error">
        <div role="alert">${D(`settings.load_error`,e)}</div>
        <ha-button @click=${()=>this._loadSettings()}>${D(`common.retry`,e)}</ha-button>
      </ha-card>`;let t=lo(this.category,this._hasOrphans(),this.wide);return!this.wide&&t?this._renderPage(t):v`<div class="layout ${this.wide?`wide`:``}">
      ${this._renderNav(t)} ${this.wide&&t?this._renderPage(t):b}
    </div>`}_renderNav(e){let t=this.hass.language,n=this._hasOrphans();return v`<nav aria-label=${D(`panel.tab.settings`,t)}>
      ${ao.map(r=>{let i=r.categories.filter(e=>e.id!==`orphans`||n);return i.length?v`<section class="group">
          <h2 class="group-label">${D(r.label,t)}</h2>
          <ha-card class="nav-card">
            ${i.map(n=>{let r=this._summary(n.id),i=n.id===`orphans`;return v`<rs-list-row
                data-id=${n.id}
                href=${`/thermalaccountant/settings/${n.id}`}
                single-line
                .icon=${n.icon}
                .iconColor=${i?`var(--rs-warn)`:``}
                .variant=${i?`warn`:`default`}
                .heading=${D(n.title,t)}
                .secondary=${r.text}
                .status=${r.on===void 0?``:r.on?`on`:`off`}
                .selected=${this.wide&&e===n.id}
                .chevron=${!this.wide}
                @click=${e=>this._onNavClick(e,n.id)}
              ></rs-list-row>`})}
          </ha-card>
        </section>`:b})}
    </nav>`}_renderPage(e){let t=this.hass.language,n=co(e);return v`<ha-card class="page ${this.wide?``:`subpage`}">
      <section aria-labelledby="page-title">
        <header class="page-head">
          <span class="page-icon ${e===`orphans`?`attention`:``}" aria-hidden="true">
            <ha-icon .icon=${n.icon}></ha-icon>
          </span>
          <div class="page-text">
            <div class="page-title-row">
              <h2 id="page-title" tabindex="-1">${D(n.title,t)}</h2>
              ${e===`notifications`?v`<rs-badge
                      .label=${D(`badge.beta`,t)}
                      .hint=${D(`badge.beta_hint`,t)}
                    ></rs-badge>`:b}
            </div>
            <p>${D(n.intro,t)}</p>
          </div>
        </header>
        <div class="page-body">
          ${this._saveError?v`<p class="rs-alert" role="alert">
                  ${D(`settings.save_error`,t,{error:this._saveError})}
                </p>`:b}
          ${this._renderPanel(e)}
        </div>
      </section>
    </ha-card>`}_renderPanel(e){switch(e){case`orphans`:return v`<rs-settings-orphans
          .hass=${this.hass}
          .rooms=${this._visibleOrphans()}
          @orphan-deleted=${e=>{this._deletedOrphans=new Set([...this._deletedOrphans,e.detail])}}
        ></rs-settings-orphans>`;case`general`:return v`<rs-settings-general
          .hass=${this.hass}
          .groupByFloor=${this._groupByFloor}
          .climateControlActive=${this._climateControlActive}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-general>`;case`sensors`:return v`<rs-settings-sensors
          .hass=${this.hass}
          .outdoorTempSensor=${this._outdoorTempSensor}
          .outdoorHumiditySensor=${this._outdoorHumiditySensor}
          .weatherEntity=${this._weatherEntity}
          .weatherSplitEnabled=${this._weatherSplitEnabled}
          .forecastTempEntity=${this._forecastTempEntity}
          .forecastCloudEntity=${this._forecastCloudEntity}
          .forecastHumidityEntity=${this._forecastHumidityEntity}
          .forecastPrecipitationEntity=${this._forecastPrecipitationEntity}
          .currentCloudSensor=${this._currentCloudSensor}
          .currentWindSensor=${this._currentWindSensor}
          .forecastWindEntity=${this._forecastWindEntity}
          .outdoorUnavailableNotify=${this._outdoorUnavailableNotify}
          .sensorStaleMinutes=${this._sensorStaleMinutes}
          .tempReadoutWindowMin=${this._tempReadoutWindowMin}
          .sensorFrozenCheckEnabled=${this._sensorFrozenCheckEnabled}
          .sensorFrozenMinutes=${this._sensorFrozenMinutes}
          .sensorAutoCalibrateEnabled=${this._sensorAutoCalibrateEnabled}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-sensors>`;case`price`:return v`<rs-settings-tou
          .hass=${this.hass}
          .touEnabled=${this._touEnabled}
          .touTierSource=${this._touTierSource}
          .touLookahead=${this._touLookahead}
          .touRateEntity=${this._touRateEntity}
          .touPeriodEntity=${this._touPeriodEntity}
          .touNextChangeEntity=${this._touNextChangeEntity}
          .touNextRateEntity=${this._touNextRateEntity}
          .touNextPeriodEntity=${this._touNextPeriodEntity}
          .touNextChangeTier=${this._touNextChangeTier}
          .touCalendarEntities=${this._touCalendarEntities}
          .touRateWindows=${this._touRateWindows}
          .touFlagEntities=${this._touFlagEntities}
          .touPeakThreshold=${this._touPeakThreshold}
          .touMidThreshold=${this._touMidThreshold}
          .touUltraThreshold=${this._touUltraThreshold}
          .touPeriodAliases=${this._touPeriodAliases}
          .touHeatMin=${this._touHeatMin}
          .touHeatMax=${this._touHeatMax}
          .touCoolMin=${this._touCoolMin}
          .touCoolMax=${this._touCoolMax}
          .touSwing=${this._touSwing}
          .touMinSavingsPct=${this._touMinSavingsPct}
          .touPriceWeighting=${this._touPriceWeighting}
          .touArriveSolver=${this._touArriveSolver}
          .touCopWeighting=${this._touCopWeighting}
          .touFuelCosts=${this._touFuelCosts}
          .touExtraTiers=${this._touExtraTiers}
          .touTierInfo=${this.touTierInfo}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-tou>`;case`control`:return v`<rs-settings-control
          .hass=${this.hass}
          .controlMode=${this._controlMode}
          .outdoorCoolingMin=${this._outdoorCoolingMin}
          .outdoorHeatingMax=${this._outdoorHeatingMax}
          .predictionEnabled=${this._predictionEnabled}
          .activityLogEnabled=${this._activityLogEnabled}
          .scheduleOffAction=${this._scheduleOffAction}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-control>`;case`presence`:return v`<rs-settings-presence
          .hass=${this.hass}
          .presenceEnabled=${this._presenceEnabled}
          .presencePersons=${this._presencePersons}
          .presenceAwayAction=${this._presenceAwayAction}
          .presenceClearsOverride=${this._presenceClearsOverride}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-presence>`;case`vacation`:return v`<rs-settings-vacation
          .hass=${this.hass}
          .vacationActive=${this._vacationActive}
          .vacationTemp=${this._vacationTemp}
          .vacationUntil=${this._vacationUntil}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-vacation>`;case`valve`:return v`<rs-settings-valve
          .hass=${this.hass}
          .valveProtectionEnabled=${this._valveProtectionEnabled}
          .valveProtectionInterval=${this._valveProtectionInterval}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-valve>`;case`compressor`:return v`<rs-settings-compressor
          .hass=${this.hass}
          .compressorGroups=${this._compressorGroups}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-compressor>`;case`coil_dry`:return v`<rs-settings-coil-dry
          .hass=${this.hass}
          .coilDryEnabled=${this._coilDryEnabled}
          .coilDryMinutes=${this._coilDryMinutes}
          .coilDryMode=${this._coilDryMode}
          .coilDryFanMode=${this._coilDryFanMode}
          .coilDryMinCoolingMinutes=${this._coilDryMinCoolingMinutes}
          .coilDryDrainMinutes=${this._coilDryDrainMinutes}
          .availableFanModes=${this._availableAcFanModes()}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-coil-dry>`;case`mold`:return v`<rs-settings-mold
          .hass=${this.hass}
          .moldDetectionEnabled=${this._moldDetectionEnabled}
          .moldHumidityThreshold=${this._moldHumidityThreshold}
          .moldFRsi=${this._moldFRsi}
          .moldSustainedMinutes=${this._moldSustainedMinutes}
          .moldPreventionEnabled=${this._moldPreventionEnabled}
          .moldPreventionIntensity=${this._moldPreventionIntensity}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-mold>`;case`notifications`:return v`<rs-settings-notifications
          .hass=${this.hass}
          .notificationsEnabled=${this._moldNotificationsEnabled}
          .notificationTargets=${this._moldNotificationTargets}
          .notificationCooldown=${this._moldNotificationCooldown}
          .moldDetectionEnabled=${this._moldDetectionEnabled}
          .moldPreventionEnabled=${this._moldPreventionEnabled}
          .moldPreventionNotify=${this._moldPreventionNotify}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-notifications>`;case`learning`:return v`<rs-settings-learning
          .hass=${this.hass}
          .rooms=${this.rooms}
          .learningDisabledRooms=${this._learningDisabledRooms}
          .controlMode=${this._controlMode}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-learning>`;case`model`:return v`<rs-settings-model
          .hass=${this.hass}
          .rooms=${this.rooms}
          .modelComplexity=${this._modelComplexity}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-model>`;case`reset`:return v`<rs-settings-reset
          .hass=${this.hass}
          .rooms=${this.rooms}
        ></rs-settings-reset>`}}_summary(e){let t=this.hass.language,n=D(`settings.summary.off`,t),r=e=>k(e);switch(e){case`orphans`:{let e=this._visibleOrphans().map(e=>e.display_name||e.area_id);return{text:D(e.length===1?`settings.summary.orphans_one`:`settings.summary.orphans`,t,{count:r(e.length),names:new Intl.ListFormat(O).format(e)})}}case`general`:{if(!this._climateControlActive)return{text:D(`settings.summary.general_off`,t),on:!1};let e=Object.values(this.rooms).filter(e=>(e.devices?.length??0)>0&&!e.is_outdoor&&e.climate_control_enabled!==!1).length;return{text:D(e===1?`settings.summary.general_on_one`:`settings.summary.general_on`,t,{count:r(e)}),on:!0}}case`vacation`:{if(!this._vacationActive)return{text:n,on:!1};let e=`${P(this._vacationTemp,this.hass,0,1)}\u00a0${j(this.hass)}`,r=this._vacationUntil?new Date(this._vacationUntil):null;return{text:r&&!isNaN(r.getTime())?D(`settings.summary.vacation_until`,t,{temp:e,date:new Intl.DateTimeFormat(O,{weekday:`short`,day:`numeric`,month:`short`,hour:`numeric`,minute:`2-digit`}).format(r)}):D(`settings.summary.vacation_open`,t,{temp:e}),on:!0}}case`presence`:{if(!this._presenceEnabled)return{text:n,on:!1};let e=this._presencePersons.filter(e=>e).length,i=D(this._presenceAwayAction===`off`?`settings.summary.away_off`:`settings.summary.away_eco`,t);return{text:D(e===0?`settings.summary.presence_none`:e===1?`settings.summary.presence_one`:`settings.summary.presence`,t,{count:r(e),action:i}),on:!0}}case`control`:return{text:this._controlMode===`bangbang`?D(`settings.summary.control_simple`,t):D(`settings.summary.control_rhc`,t)};case`sensors`:{let e=[];if(this._outdoorTempSensor){let n=this._sensorValue(this._outdoorTempSensor);e.push(n===null?D(`settings.summary.outdoor_waiting`,t):D(`settings.summary.outdoor`,t,{value:`${k(n,1)}\u00a0${j(this.hass)}`}))}if(this._outdoorHumiditySensor){let t=this._sensorValue(this._outdoorHumiditySensor);t!==null&&e.push(A(t))}if(this._weatherEntity){let n=this.hass.states[this._weatherEntity]?.attributes?.friendly_name??this._weatherEntity;e.push(D(`settings.summary.weather`,t,{name:String(n)}))}return{text:e.length?e.join(` · `):D(`settings.summary.not_set_up`,t)}}case`price`:{if(!this._touEnabled)return{text:n,on:!1};let e=this.touTierInfo?.current;return{text:e?`${D(`tou.tier.${e.tier}`,t)} · ${k(e.rate,0,4)}${this.touTierInfo?.unit?` ${this.touTierInfo.unit}`:``}`:D(`settings.summary.tou_enabled`,t),on:!0}}case`model`:return{text:D(`settings.model_level_${this._modelComplexity}`,t)};case`learning`:{let e=wn(this.rooms),n=this._learningDisabledRooms.filter(t=>e.includes(t)).length,i;return i=e.length?n?n===e.length?D(`settings.summary.learning_paused_all`,t):D(`settings.summary.learning_some`,t,{paused:r(n),count:r(e.length)}):D(e.length===1?`settings.summary.learning_all_one`:`settings.summary.learning_all`,t,{count:r(e.length)}):D(`settings.summary.learning_no_rooms`,t),{text:i}}case`mold`:{let e=[];if(this._moldDetectionEnabled&&e.push(D(`settings.summary.mold_detect`,t,{value:A(this._moldHumidityThreshold)})),this._moldPreventionEnabled){let n={light:1,medium:2,strong:3}[this._moldPreventionIntensity]??2;e.push(D(`settings.summary.mold_prevent`,t,{delta:`${k(N(n,this.hass),0,1)}\u00a0${j(this.hass)}`}))}return e.length?{text:e.join(` · `),on:!0}:{text:n,on:!1}}case`valve`:return this._valveProtectionEnabled?{text:D(`settings.summary.valve_on`,t,{days:r(this._valveProtectionInterval)}),on:!0}:{text:n,on:!1};case`compressor`:{let e=this._compressorGroups.length;if(!e)return{text:D(`settings.summary.compressor_none`,t)};let n=this._compressorGroups.reduce((e,t)=>e+t.members.length,0);return{text:[D(e===1?`settings.summary.groups_one`:`settings.summary.groups`,t,{count:r(e)}),D(n===1?`settings.summary.devices_one`:`settings.summary.devices`,t,{count:r(n)})].join(` · `)}}case`coil_dry`:return this._coilDryEnabled?{text:D(`settings.summary.coil_dry_on`,t,{time:jt(this._coilDryMinutes,t)}),on:!0}:{text:n,on:!1};case`notifications`:{if(!this._moldNotificationsEnabled)return{text:n,on:!1};if(!this._moldDetectionEnabled&&!(this._moldPreventionEnabled&&this._moldPreventionNotify))return{text:D(`settings.summary.notify_no_source`,t),on:!1};let e=this._moldNotificationTargets.filter(e=>e.entity_id).length;return{text:D(e===0?`settings.summary.notify_none`:e===1?`settings.summary.notify_one`:`settings.summary.notify`,t,{count:r(e)}),on:!0}}case`reset`:return{text:D(`settings.summary.reset`,t)}}}_sensorValue(e){let t=this.hass.states[e];if(!t||t.state===`unavailable`||t.state===`unknown`)return null;let n=parseFloat(t.state);return isNaN(n)?null:n}_visibleOrphans(){return this.roomsWithoutArea.filter(e=>!this._deletedOrphans.has(e.area_id))}_hasOrphans(){return this._visibleOrphans().length>0}_onNavClick(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this._selectCategory(t))}_selectCategory(e){this.dispatchEvent(new CustomEvent(`settings-category-changed`,{detail:{category:e},bubbles:!0,composed:!0}))}_onSettingChanged(e){let{key:t,value:n}=e.detail;this._setFields({[t]:n}),this._dirty.set(t,++this._revision),this._autoSave()}_availableAcFanModes(){let e=new Map;for(let t of Object.values(this.rooms??{}))for(let n of t.devices??[]){if(n.type!==`ac`)continue;let t=this.hass?.states?.[n.entity_id];for(let n of t?.attributes?.fan_modes??[])e.has(n)||e.set(n,Ii(this.hass,n,t))}return[...e].map(([e,t])=>({value:e,label:t}))}_autoSave(){this._saveDebounce&&clearTimeout(this._saveDebounce),this._saveDebounce=setTimeout(()=>{this._saveDebounce=void 0,this._doSave()},500)}async _doSave(){let e=new Map(this._dirty);if(!e.size)return;let t=this._fields(),n=t.compressorGroups;Ho=n.filter(e=>Eo(e,n)!==null);let r={};for(let[n,i]of Go)i.fields.some(t=>e.has(t))&&(r[n]=i.write(t));z(this,`saving`),this._saving++,this._saveEpoch++;try{let t=await this.hass.callWS({type:`thermalaccountant/settings/save`,...r});this._settle(e),this._adopt(t.settings,{keep:new Set(Object.keys(r))}),this._saveError=``,z(this,`saved`)}catch(t){let n=this.hass.language;if(this._saveError=B(t,D(`error.unknown`,n),n),this._settle(e),this._stored){let t=this._stored;for(let[n,r]of Go)r.read&&r.fields.some(t=>e.has(t))&&(r.fields.some(e=>this._dirty.has(e))||this._setFields(r.read(t[n])))}z(this,`error`)}finally{this._saving--,this._saveEpoch++}}_settle(e){for(let[t,n]of e)this._dirty.get(t)===n&&this._dirty.delete(t)}static{this.styles=[F,On,l`
      :host {
        display: block;
      }

      .layout {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-5);
      }

      .layout.wide {
        display: grid;
        grid-template-columns: 330px minmax(0, 1fr);
        align-items: start;
      }

      nav {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-4);
        min-width: 0;
      }

      .group-label {
        margin: 0 var(--rs-space-2) var(--rs-space-2);
        font-size: var(--rs-font-sm);
        font-weight: 500;
        color: var(--secondary-text-color);
      }

      .nav-card {
        padding: var(--rs-space-1);
        --rs-list-row-padding: var(--rs-space-3);
      }

      .page {
        min-width: 0;
      }

      .page-head {
        display: flex;
        gap: var(--rs-space-4);
        align-items: flex-start;
        padding: var(--rs-space-5) var(--rs-space-5) var(--rs-space-4);
      }

      .page-icon {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        flex: none;
        display: grid;
        place-items: center;
        background: var(--rs-fill-primary);
        color: var(--primary-color);
        --mdc-icon-size: 26px;
      }

      .page-icon.attention {
        background: color-mix(in srgb, var(--rs-warn) 14%, transparent);
        color: var(--rs-warn);
      }

      .page-text {
        min-width: 0;
      }

      .page-title-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
        margin-top: 2px;
      }

      h2 {
        margin: 0;
        font-size: 22px;
        font-weight: 400;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }

      h2:focus {
        outline: none;
      }

      .subpage .page-icon {
        display: none;
      }

      .subpage h2 {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .page-text p {
        margin: var(--rs-space-1) 0 0;
        color: var(--secondary-text-color);
        font-size: 13px;
        line-height: 1.5;
        max-width: 70ch;
      }

      .page-body {
        --rs-settings-inline: var(--rs-space-5);
        padding: 0 var(--rs-space-5) var(--rs-space-1);
      }

      @media (max-width: 600px) {
        .page-head {
          padding: var(--rs-space-4) var(--rs-space-4) var(--rs-space-3);
        }

        .page-body {
          --rs-settings-inline: var(--rs-space-4);
          padding: 0 var(--rs-space-4);
        }

        h2 {
          font-size: var(--rs-font-xl);
        }
      }

      .loading {
        padding: 80px 16px;
        text-align: center;
        color: var(--secondary-text-color);
      }

      .load-error {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--rs-space-3);
        padding: var(--rs-space-4);
        color: var(--primary-text-color);
      }
    `]}};I([w({attribute:!1})],X.prototype,`hass`,void 0),I([w({attribute:!1})],X.prototype,`rooms`,void 0),I([w({attribute:!1})],X.prototype,`roomsWithoutArea`,void 0),I([w({attribute:!1})],X.prototype,`touTierInfo`,void 0),I([w({type:String})],X.prototype,`category`,void 0),I([w({type:Boolean})],X.prototype,`wide`,void 0),I([T()],X.prototype,`_deletedOrphans`,void 0),I([T()],X.prototype,`_groupByFloor`,void 0),I([T()],X.prototype,`_climateControlActive`,void 0),I([T()],X.prototype,`_learningDisabledRooms`,void 0),I([T()],X.prototype,`_modelComplexity`,void 0),I([T()],X.prototype,`_outdoorTempSensor`,void 0),I([T()],X.prototype,`_touEnabled`,void 0),I([T()],X.prototype,`_touTierSource`,void 0),I([T()],X.prototype,`_touLookahead`,void 0),I([T()],X.prototype,`_touRateEntity`,void 0),I([T()],X.prototype,`_touPeriodEntity`,void 0),I([T()],X.prototype,`_touNextChangeEntity`,void 0),I([T()],X.prototype,`_touNextRateEntity`,void 0),I([T()],X.prototype,`_touNextPeriodEntity`,void 0),I([T()],X.prototype,`_touNextChangeTier`,void 0),I([T()],X.prototype,`_touCalendarEntities`,void 0),I([T()],X.prototype,`_touRateWindows`,void 0),I([T()],X.prototype,`_touFlagEntities`,void 0),I([T()],X.prototype,`_touPeakThreshold`,void 0),I([T()],X.prototype,`_touMidThreshold`,void 0),I([T()],X.prototype,`_touUltraThreshold`,void 0),I([T()],X.prototype,`_touPeriodAliases`,void 0),I([T()],X.prototype,`_touHeatMin`,void 0),I([T()],X.prototype,`_touHeatMax`,void 0),I([T()],X.prototype,`_touCoolMin`,void 0),I([T()],X.prototype,`_touCoolMax`,void 0),I([T()],X.prototype,`_touSwing`,void 0),I([T()],X.prototype,`_touMinSavingsPct`,void 0),I([T()],X.prototype,`_touPriceWeighting`,void 0),I([T()],X.prototype,`_touArriveSolver`,void 0),I([T()],X.prototype,`_touCopWeighting`,void 0),I([T()],X.prototype,`_touFuelCosts`,void 0),I([T()],X.prototype,`_touExtraTiers`,void 0),I([T()],X.prototype,`_outdoorHumiditySensor`,void 0),I([T()],X.prototype,`_outdoorCoolingMin`,void 0),I([T()],X.prototype,`_outdoorHeatingMax`,void 0),I([T()],X.prototype,`_controlMode`,void 0),I([T()],X.prototype,`_weatherEntity`,void 0),I([T()],X.prototype,`_weatherSplitEnabled`,void 0),I([T()],X.prototype,`_forecastTempEntity`,void 0),I([T()],X.prototype,`_forecastCloudEntity`,void 0),I([T()],X.prototype,`_forecastHumidityEntity`,void 0),I([T()],X.prototype,`_forecastPrecipitationEntity`,void 0),I([T()],X.prototype,`_currentCloudSensor`,void 0),I([T()],X.prototype,`_currentWindSensor`,void 0),I([T()],X.prototype,`_forecastWindEntity`,void 0),I([T()],X.prototype,`_outdoorUnavailableNotify`,void 0),I([T()],X.prototype,`_sensorStaleMinutes`,void 0),I([T()],X.prototype,`_tempReadoutWindowMin`,void 0),I([T()],X.prototype,`_sensorFrozenCheckEnabled`,void 0),I([T()],X.prototype,`_sensorFrozenMinutes`,void 0),I([T()],X.prototype,`_sensorAutoCalibrateEnabled`,void 0),I([T()],X.prototype,`_predictionEnabled`,void 0),I([T()],X.prototype,`_activityLogEnabled`,void 0),I([T()],X.prototype,`_vacationActive`,void 0),I([T()],X.prototype,`_vacationTemp`,void 0),I([T()],X.prototype,`_vacationUntil`,void 0),I([T()],X.prototype,`_presenceEnabled`,void 0),I([T()],X.prototype,`_presencePersons`,void 0),I([T()],X.prototype,`_presenceAwayAction`,void 0),I([T()],X.prototype,`_presenceClearsOverride`,void 0),I([T()],X.prototype,`_scheduleOffAction`,void 0),I([T()],X.prototype,`_valveProtectionEnabled`,void 0),I([T()],X.prototype,`_valveProtectionInterval`,void 0),I([T()],X.prototype,`_moldDetectionEnabled`,void 0),I([T()],X.prototype,`_moldHumidityThreshold`,void 0),I([T()],X.prototype,`_moldFRsi`,void 0),I([T()],X.prototype,`_moldSustainedMinutes`,void 0),I([T()],X.prototype,`_moldNotificationCooldown`,void 0),I([T()],X.prototype,`_moldNotificationsEnabled`,void 0),I([T()],X.prototype,`_moldNotificationTargets`,void 0),I([T()],X.prototype,`_moldPreventionEnabled`,void 0),I([T()],X.prototype,`_moldPreventionIntensity`,void 0),I([T()],X.prototype,`_moldPreventionNotify`,void 0),I([T()],X.prototype,`_compressorGroups`,void 0),I([T()],X.prototype,`_coilDryEnabled`,void 0),I([T()],X.prototype,`_coilDryMinutes`,void 0),I([T()],X.prototype,`_coilDryMode`,void 0),I([T()],X.prototype,`_coilDryFanMode`,void 0),I([T()],X.prototype,`_coilDryMinCoolingMinutes`,void 0),I([T()],X.prototype,`_coilDryDrainMinutes`,void 0),I([T()],X.prototype,`_loaded`,void 0),I([T()],X.prototype,`_loadFailed`,void 0),I([T()],X.prototype,`_saveError`,void 0),X=I([C(`rs-settings`)],X);var Yo=864e5;function Xo(e){let t=e?.config?.time_zone;if(t)try{return new Intl.DateTimeFormat(`en-US`,{timeZone:t}),t}catch{return}}function Zo(e,t){let n={};for(let r of new Intl.DateTimeFormat(`en-US`,{timeZone:t,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`}).formatToParts(e))r.type!==`literal`&&(n[r.type]=Number(r.value));return n}function Qo(e,t){let n=Zo(e,t);return Date.UTC(n.year,n.month-1,n.day,n.hour%24,n.minute,n.second)-Math.floor(e/1e3)*1e3}function $o(e,t){let n=Zo(e,t),r=e=>String(e).padStart(2,`0`);return`${n.year}-${r(n.month)}-${r(n.day)}`}function es(e,t){let[n,r,i]=e.split(`-`).map(Number),a=Date.UTC(n,r-1,i);return a-Qo(a-Qo(a,t),t)}function ts(e,t,n=Date.now()){return{start:es($o(es($o(n,t),t)+Yo/2-(e-1)*Yo,t),t),end:n}}function ns(e,t,n){return $o(e,n)===$o(t,n)}function rs(e,t){return new Intl.DateTimeFormat(O,{day:`numeric`,month:`short`,timeZone:t}).format(e)}function is(e,t){return new Intl.DateTimeFormat(O,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`,timeZone:t}).format(e)}function as(e,t){return new Intl.DateTimeFormat(O,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`,timeZone:t}).format(e)}function os(e,t={day:`numeric`,month:`short`}){let[n,r,i]=e.split(`-`).map(Number);return new Intl.DateTimeFormat(O,{...t,timeZone:`UTC`}).format(Date.UTC(n,r-1,i,12))}var ss={"24h":1,"2d":2,"7d":7,"30d":30},cs=[`room_temp`,`outdoor_temp`,`target_temp`,`mode`,`predicted_temp`,`window_open`,`heating_power`,`solar_irradiance`,`blind_position`,`cover_reason`,`device_setpoint`,`humidity`,`heat_target`,`cool_target`,`target_reason`,`mold_boost`,`price`,`price_level`,`price_shift`];function ls(e){if(e==null)return``;let t=String(e);return/[",\n]/.test(t)?`"${t.replace(/"/g,`""`)}"`:t}function us(e){let t=[...e.history,...e.detail];return t.length===0?null:[[`timestamp`,`datetime`,...cs].join(`,`),...t.map(e=>[e.ts,new Date(e.ts*1e3).toISOString(),...cs.map(t=>e[t])].map(ls).join(`,`))].join(`
`)}function ds(e,t,n){let r=new Blob([e],{type:`${n};charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=t,a.click(),URL.revokeObjectURL(i)}function fs(e,t,n,r,i,a,o){let s=e?.areas?.[n],c=(t[n]?.display_name||s?.name||n).replace(/\s+/g,`_`).toLowerCase();return a?`thermalaccountant_${a}_${c}.${o}`:`thermalaccountant_${c}_${new Date(r).toISOString().slice(0,10)}_${new Date(i).toISOString().slice(0,10)}.${o}`}function ps(e){return navigator.clipboard?.writeText?(navigator.clipboard.writeText(e).catch(()=>{ms(e)}),!0):ms(e)}function ms(e){let t=document.createElement(`textarea`);t.value=e,t.style.position=`fixed`,t.style.opacity=`0`,document.body.appendChild(t),t.select();let n=!1;try{n=document.execCommand(`copy`)}catch(e){console.debug(`[ThermalAccountant] clipboard fallback:`,e)}return document.body.removeChild(t),n}S(),E(),L();var hs=class extends x{constructor(...e){super(...e),this.chips=[],this.label=``,this.scrollable=!1}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
      }

      :host([scrollable]) .chips {
        flex-wrap: nowrap;
        overflow-x: auto;
        overscroll-behavior-x: contain;
        scrollbar-width: thin;
        /* room for the focus ring, which overflow would clip */
        padding: 3px;
        margin: -3px;
      }

      @media (pointer: coarse) {
        :host([scrollable]) .chips {
          scrollbar-width: none;
        }
      }

      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex: none;
        max-width: 260px;
        height: 32px;
        box-sizing: border-box;
        padding: 0 12px;
        border: 1px solid var(--rs-border);
        border-radius: 16px;
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
        font-size: 13px;
        white-space: nowrap;
        cursor: pointer;
        touch-action: manipulation;
        transition:
          background-color 0.15s ease,
          border-color 0.15s ease;
      }

      :host([scrollable]) .chip {
        height: 36px;
        border-radius: 18px;
        padding: 0 12px 0 10px;
      }

      @media (pointer: coarse) {
        :host([scrollable]) .chip {
          height: var(--rs-touch);
          border-radius: 22px;
        }
      }

      .chip:hover {
        border-color: var(--rs-border-strong);
        background: var(--rs-fill);
      }

      .chip:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .chip[aria-checked="true"] {
        border-color: var(--primary-color);
        color: var(--primary-color);
        background: var(--rs-fill-primary);
      }

      .chip ha-icon {
        --mdc-icon-size: 16px;
        flex: none;
      }

      :host([scrollable]) .chip ha-icon {
        --mdc-icon-size: 18px;
        color: var(--secondary-text-color);
      }

      :host([scrollable]) .chip[aria-checked="true"] ha-icon {
        color: var(--primary-color);
      }

      .name {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .meta {
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .chip[aria-checked="true"] .meta {
        color: inherit;
        opacity: 0.8;
      }

      @media (prefers-reduced-motion: reduce) {
        .chip {
          transition: none;
        }
      }
    `]}render(){let e=this.chips.find(e=>e.active)?.id??this.chips[0]?.id;return v`
      <div class="chips" role="radiogroup" aria-label=${this.label} @keydown=${this._onKey}>
        ${this.chips.map(t=>v`
            <button
              type="button"
              role="radio"
              class="chip"
              data-id=${t.id}
              aria-checked=${t.active?`true`:`false`}
              tabindex=${t.id===e?`0`:`-1`}
              @click=${()=>this._onChipClick(t.id)}
            >
              ${t.icon?v`<ha-icon .icon=${t.icon} aria-hidden="true"></ha-icon>`:b}
              <span class="name">${t.label}</span>
              ${t.meta?v`<span class="meta">${t.meta}</span>`:b}
            </button>
          `)}
      </div>
    `}updated(e){this.scrollable&&e.has(`chips`)&&this._revealActive()}_revealActive(){let e=this.renderRoot.querySelector(`.chips`),t=this.renderRoot.querySelector(`.chip[aria-checked="true"]`);if(!e||!t)return;let n=t.getBoundingClientRect().left-e.getBoundingClientRect().left+e.scrollLeft,r=n+t.offsetWidth;n<e.scrollLeft?e.scrollLeft=n-8:r>e.scrollLeft+e.clientWidth&&(e.scrollLeft=r-e.clientWidth+8)}_onKey(e){if(![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let t=[...this.renderRoot.querySelectorAll(`.chip`)];if(!t.length)return;e.preventDefault();let n=t.indexOf(e.composedPath()[0]),r=getComputedStyle(this).direction===`rtl`,i;i=e.key===`Home`?0:e.key===`End`?t.length-1:(n+(e.key===`ArrowDown`||e.key!==`ArrowUp`&&e.key===`ArrowRight`!==r?1:-1)+t.length)%t.length,t.forEach((e,t)=>e.tabIndex=t===i?0:-1),t[i].focus()}_onChipClick(e){this.dispatchEvent(new CustomEvent(`chip-clicked`,{detail:e,bubbles:!0,composed:!0}))}};I([w({type:Array})],hs.prototype,`chips`,void 0),I([w({type:String})],hs.prototype,`label`,void 0),I([w({type:Boolean,reflect:!0})],hs.prototype,`scrollable`,void 0),hs=I([C(`rs-chip-group`)],hs),S(),E(),L();var gs=class extends x{constructor(...e){super(...e),this.items=[],this.label=``,this.icon=`mdi:dots-vertical`,this.size=`sm`,this.text=``,this.disabled=!1,this._open=!1,this._onDocPointer=e=>{e.composedPath().includes(this)||this.close()},this._onViewportChange=e=>{e.type===`scroll`&&e.composedPath().includes(this)||this.close()}}static{this.styles=[F,kn,l`
      :host {
        display: inline-flex;
        position: relative;
      }

      [role="menu"] {
        min-width: 200px;
        max-width: min(320px, calc(100vw - 16px));
        padding: 4px;
        display: flex;
        flex-direction: column;
      }

      [role="menu"]:popover-open {
        padding: 4px;
      }

      [role="menuitem"] {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: var(--rs-touch);
        padding: 0 12px;
        border: none;
        border-radius: 6px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--rs-font-md);
        text-align: left;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }

      [role="menuitem"] ha-icon {
        color: var(--secondary-text-color);
      }

      [role="menuitem"]:hover:not(:disabled),
      [role="menuitem"]:focus-visible {
        background: var(--rs-fill-strong);
        outline: none;
      }

      [role="menuitem"]:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .text-trigger {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 36px;
        padding: 0 10px 0 12px;
        border: 1px solid var(--rs-border);
        border-radius: 18px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: 13px;
        font-weight: 500;
        white-space: nowrap;
        cursor: pointer;
        --mdc-icon-size: 18px;
        transition: background-color 0.15s ease;
      }

      @media (pointer: coarse) {
        .text-trigger {
          height: var(--rs-touch);
        }
      }

      .text-trigger ha-icon {
        color: var(--secondary-text-color);
      }

      .text-trigger .chevron {
        --mdc-icon-size: 16px;
      }

      .text-trigger:hover:not(:disabled) {
        background: var(--rs-fill);
      }

      .text-trigger:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .text-trigger:disabled {
        opacity: 0.4;
        cursor: default;
      }

      @media (max-width: 600px) {
        .text-trigger {
          padding: 0 8px 0 10px;
        }
        .text-trigger .text {
          display: none;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .text-trigger {
          transition: none;
        }
      }
    `]}disconnectedCallback(){super.disconnectedCallback(),this._removeDocListeners(),this._open=!1}render(){return v`
      ${this.text?v`<button
              type="button"
              class="text-trigger"
              aria-label=${this.label||this.text}
              aria-haspopup="menu"
              aria-expanded=${this._open?`true`:`false`}
              ?disabled=${this.disabled}
              @click=${this._toggle}
              @keydown=${this._onTriggerKey}
            >
              <ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon>
              <span class="text">${this.text}</span>
              <ha-icon class="chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
            </button>`:v`<rs-icon-button
              .icon=${this.icon}
              .label=${this.label}
              .size=${this.size}
              .disabled=${this.disabled}
              haspopup="menu"
              .expanded=${this._open}
              @click=${this._toggle}
              @keydown=${this._onTriggerKey}
            ></rs-icon-button>`}
      ${this._open?v`<div
              class="floating"
              role="menu"
              aria-label=${this.label}
              @keydown=${this._onMenuKey}
              @click=${e=>e.stopPropagation()}
            >
              ${this.items.map(e=>v`<button
                    type="button"
                    role="menuitem"
                    tabindex="-1"
                    ?disabled=${e.disabled}
                    @click=${()=>this._select(e)}
                  >
                    ${e.icon?v`<ha-icon .icon=${e.icon}></ha-icon>`:b}
                    <span>${e.label}</span>
                  </button>`)}
            </div>`:b}
    `}updated(e){if(e.has(`disabled`)&&this.disabled&&this.close(),e.has(`_open`)&&this._open){let e=this.renderRoot.querySelector(`[role=menu]`);if(!e)return;Pn(e),In(this,e,`end`),this._items()[0]?.focus()}}_items(){return[...this.renderRoot.querySelectorAll(`[role=menuitem]:not(:disabled)`)]}_toggle(e){e.stopPropagation(),this.disabled||(this._open?this.close():this._openMenu())}_openMenu(){this._open=!0,document.addEventListener(`pointerdown`,this._onDocPointer,!0),document.addEventListener(`scroll`,this._onViewportChange,!0),window.addEventListener(`resize`,this._onViewportChange,!0)}close(e=!1){this._open&&(Fn(this.renderRoot.querySelector(`[role=menu]`)),this._open=!1,this._removeDocListeners(),e&&(this.renderRoot.querySelector(`rs-icon-button`)?.focusQuietly(),this.renderRoot.querySelector(`.text-trigger`)?.focus()))}_select(e){e.disabled||(this.close(!0),this.dispatchEvent(new CustomEvent(`menu-select`,{detail:{value:e.value},bubbles:!0,composed:!0})))}_onTriggerKey(e){e.key===`ArrowDown`&&!this._open&&!this.disabled&&(e.preventDefault(),this._openMenu())}_onMenuKey(e){let t=this._items(),n=t.indexOf(e.composedPath()[0]);e.key===`ArrowDown`||e.key===`ArrowUp`?(e.preventDefault(),t[(n+(e.key===`ArrowDown`?1:-1)+t.length)%t.length]?.focus()):e.key===`Home`||e.key===`End`?(e.preventDefault(),(e.key===`Home`?t[0]:t[t.length-1])?.focus()):e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),this.close(!0)):e.key===`Tab`&&this.close()}_removeDocListeners(){document.removeEventListener(`pointerdown`,this._onDocPointer,!0),document.removeEventListener(`scroll`,this._onViewportChange,!0),window.removeEventListener(`resize`,this._onViewportChange,!0)}};I([w({attribute:!1})],gs.prototype,`items`,void 0),I([w({type:String})],gs.prototype,`label`,void 0),I([w({type:String})],gs.prototype,`icon`,void 0),I([w({type:String})],gs.prototype,`size`,void 0),I([w({type:String})],gs.prototype,`text`,void 0),I([w({type:Boolean,reflect:!0})],gs.prototype,`disabled`,void 0),I([T()],gs.prototype,`_open`,void 0),gs=I([C(`rs-menu`)],gs),S(),E(),L();var _s=[{key:`24h`,labelKey:`analytics.range_1d`},{key:`2d`,labelKey:`analytics.range_2d`},{key:`7d`,labelKey:`analytics.range_7d`},{key:`30d`,labelKey:`analytics.range_30d`}],vs=class extends x{constructor(...e){super(...e),this.rooms={},this.selectedRoom=``,this.rangeStart=0,this.rangeEnd=0,this.activeQuick=`24h`,this.data=null,this.language=`en`,this._diagLoading=!1}render(){let e=this.language;return v`
      <rs-chip-group
        scrollable
        .label=${D(`analytics.room`,e)}
        .chips=${this._roomChips()}
        @chip-clicked=${this._onRoomChip}
      ></rs-chip-group>
      ${this.selectedRoom?this._renderControls(e):b}
    `}_roomChips(){return Object.entries(this.rooms).map(([e,t])=>{let n=this.hass?.areas?.[e],r=t.live?.current_temp;return{id:e,label:t.display_name||n?.name||e,icon:n?.icon||`mdi:texture-box`,meta:r==null?void 0:`${P(r,this.hass)}°`,active:e===this.selectedRoom}})}_renderControls(e){let t=!!this.data&&(this.data.history.length>0||this.data.detail.length>0),n=this.activeQuick===null,r=Xo(this.hass),i=ns(this.rangeStart,this.rangeEnd,r),a=i?is(this.rangeEnd,r):as(this.rangeEnd,r),o=es($o(this.rangeStart,r),r)===this.rangeStart,s=!i&&o?rs(this.rangeStart,r):as(this.rangeStart,r),c=_s.map(t=>({value:t.key,label:D(t.labelKey,e)})),l=t=>[{value:`${t}-download`,label:D(`analytics.export_download`,e),icon:`mdi:download`},{value:`${t}-copy`,label:D(`analytics.export_clipboard`,e),icon:`mdi:content-copy`}];return v`
      <div class="controls">
        <rs-segmented
          class="quick"
          reselect
          .label=${D(`analytics.range`,e)}
          .options=${c}
          .value=${this.activeQuick}
          @value-changed=${this._onQuick}
        ></rs-segmented>
        <div class="custom">
          <div class="picker ${n?`active`:``}">
            <ha-date-range-picker
              .hass=${this.hass}
              .startDate=${new Date(this.rangeStart)}
              .endDate=${new Date(this.rangeEnd)}
              .ranges=${!1}
              time-picker
              auto-apply
              minimal
              @value-changed=${this._onDateRangeChanged}
            ></ha-date-range-picker>
          </div>
          <span class="range-text ${n?`custom`:``}">${s} – ${a}</span>
          <span class="grow"></span>
          <rs-menu
            icon="mdi:download"
            .text=${D(`analytics.export`,e)}
            .label=${D(`analytics.export`,e)}
            .items=${l(`csv`)}
            .disabled=${!t}
            @menu-select=${this._onMenu}
          ></rs-menu>
          <rs-menu
            .icon=${this._diagLoading?`mdi:loading`:`mdi:stethoscope`}
            .text=${D(`analytics.copy_diagnostics`,e)}
            .label=${D(`analytics.copy_diagnostics`,e)}
            .items=${l(`diag`)}
            .disabled=${this._diagLoading}
            @menu-select=${this._onMenu}
          ></rs-menu>
        </div>
      </div>
    `}_onRoomChip(e){e.stopPropagation();let t=e.detail;t&&t!==this.selectedRoom&&this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0}))}_onQuick(e){e.stopPropagation();let t=ss[e.detail.value];if(!t)return;let{start:n,end:r}=ts(t,Xo(this.hass));this._fireRange(e.detail.value,n,r)}_onDateRangeChanged(e){e.stopPropagation();let{startDate:t,endDate:n}=e.detail.value;t&&n&&this._fireRange(null,t.getTime(),n.getTime())}_fireRange(e,t,n){this.dispatchEvent(new CustomEvent(`range-changed`,{detail:{activeQuick:e,rangeStart:t,rangeEnd:n,chartAnchor:n},bubbles:!0,composed:!0}))}_onMenu(e){switch(e.stopPropagation(),e.detail.value){case`csv-download`:this._exportCsv();break;case`csv-copy`:this._copyCsv();break;case`diag-download`:this._diagnostics(e=>ds(e,`thermalaccountant_diagnostics.json`,`application/json`));break;case`diag-copy`:this._diagnostics(e=>ps(e))}}_exportCsv(){let e=this.data?us(this.data):null;e&&ds(e,fs(this.hass,this.rooms,this.selectedRoom,this.rangeStart,this.rangeEnd,``,`csv`),`text/csv`)}_copyCsv(){let e=this.data?us(this.data):null;e&&ps(e)}async _diagnostics(e){if(!this._diagLoading){this._diagLoading=!0;try{let t=await this.hass.callWS({type:`thermalaccountant/diagnostics/get`});e(JSON.stringify(t,null,2))}catch(e){console.warn(`[ThermalAccountant] diagnostics export failed:`,e)}finally{this._diagLoading=!1}}}static{this.styles=[F,l`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        margin-bottom: var(--rs-space-4);
        min-width: 0;
      }

      .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--rs-space-2) var(--rs-space-3);
        min-width: 0;
      }

      .quick {
        flex: 0 1 360px;
      }

      .custom {
        flex: 1 1 auto;
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        min-width: 0;
      }

      .picker {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        border-radius: 50%;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
      }

      .picker.active {
        background: var(--rs-fill-primary);
        color: var(--primary-color);
      }

      .range-text {
        font-size: 13px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }

      .range-text.custom {
        color: var(--primary-color);
      }

      .grow {
        flex: 1;
      }

      @media (max-width: 600px) {
        .quick {
          flex: 1 1 100%;
        }
        .range-text {
          font-size: var(--rs-font-sm);
        }
      }
    `]}};I([w({attribute:!1})],vs.prototype,`hass`,void 0),I([w({attribute:!1})],vs.prototype,`rooms`,void 0),I([w({type:String})],vs.prototype,`selectedRoom`,void 0),I([w({type:Number})],vs.prototype,`rangeStart`,void 0),I([w({type:Number})],vs.prototype,`rangeEnd`,void 0),I([w({type:String})],vs.prototype,`activeQuick`,void 0),I([w({attribute:!1})],vs.prototype,`data`,void 0),I([w({type:String})],vs.prototype,`language`,void 0),I([T()],vs.prototype,`_diagLoading`,void 0),vs=I([C(`rs-analytics-toolbar`)],vs);var ys=9e5;function bs(e,t){let n=[...e].sort((e,t)=>e.ts-t.ts),r=[];return n.forEach((e,i)=>{if(!t(e))return;let a=e.ts*1e3,o=n[i+1],s=o?Math.min(o.ts*1e3,a+ys):a,c=r[r.length-1];c&&a<=c[1]?c[1]=Math.max(c[1],s):r.push([a,s])}),r}S(),E(),L();var xs=class extends x{constructor(...e){super(...e),this.icon=``,this.label=``,this.value=``,this.sub=``,this.info=``,this.pending=!1,this.tone=`default`}static{this.styles=[F,l`
      :host {
        display: flex;
        min-width: 0;
        --tile-icon: var(--secondary-text-color);
      }

      :host([tone="heat"]) {
        --tile-icon: var(--rs-heat);
      }
      :host([tone="cool"]) {
        --tile-icon: var(--rs-cool);
      }
      :host([tone="ok"]) {
        --tile-icon: var(--rs-ok);
      }

      .tile {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        padding: var(--rs-space-3) 14px;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 24px;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .head ha-icon {
        --mdc-icon-size: 16px;
        color: var(--tile-icon);
        flex: none;
      }

      .label {
        flex: 1;
        min-width: 0;
        overflow-wrap: break-word;
        hyphens: auto;
      }

      rs-info-icon {
        flex: none;
        margin: -4px -6px -4px 0;
      }

      .value {
        margin-top: var(--rs-space-1);
        font-size: 22px;
        line-height: 28px;
        font-variant-numeric: tabular-nums;
        overflow-wrap: break-word;
        color: var(--primary-text-color);
      }

      :host([pending]) .value {
        color: var(--disabled-text-color, var(--secondary-text-color));
        opacity: 0.6;
      }

      .sub {
        margin-top: 2px;
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
      }

      .visual {
        margin-top: auto;
        padding-top: var(--rs-space-2);
      }

      .visual:not(.filled) {
        display: none;
      }

      ::slotted([slot="info"]) {
        display: block;
        margin-top: 6px;
      }
    `]}render(){return v`<div class="tile">
      <div class="head">
        ${this.icon?v`<ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon>`:b}
        <span class="label">${this.label}</span>
        ${this.info?v`<rs-info-icon>${this.info}<slot name="info"></slot></rs-info-icon>`:b}
      </div>
      <div class="value">${this.value}</div>
      ${this.sub?v`<div class="sub">${this.sub}</div>`:b}
      <div class="visual"><slot name="visual" @slotchange=${this._onVisualSlot}></slot></div>
    </div>`}_onVisualSlot(e){let t=e.target;t.parentElement?.classList.toggle(`filled`,t.assignedNodes().length>0)}};I([w({type:String})],xs.prototype,`icon`,void 0),I([w({type:String})],xs.prototype,`label`,void 0),I([w({type:String})],xs.prototype,`value`,void 0),I([w({type:String})],xs.prototype,`sub`,void 0),I([w({type:String})],xs.prototype,`info`,void 0),I([w({type:Boolean,reflect:!0})],xs.prototype,`pending`,void 0),I([w({type:String,reflect:!0})],xs.prototype,`tone`,void 0),xs=I([C(`rs-stat-tile`)],xs),S(),E(),L();var Ss=[`cheap`,`normal`,`expensive`],Cs=132,ws=12,Ts=.5,Es=class extends x{constructor(...e){super(...e),this.stats=null,this.points=[],this.rangeStart=0,this.rangeEnd=0,this.bandSides=`both`,this.canHeat=!0,this.canCool=!1,this.hasWindowSensor=!1,this.showPrice=!1,this.language=`en`}render(){let e=this.stats;if(!e||e.hours<=0)return b;let t=this.language;return v`
      <rs-list-card
        .heading=${D(`analytics.summary`,t)}
        .info=${D(`analytics.info.summary`,t,{tolerance:this._delta(Ts)})}
      >
        <div class="wrap">
          <div class="body">
            ${this._renderComfort(e)}
            <div class="tiles">
              ${this.canHeat||e.heating_hours>0?this._runTile(`heat`,e.heating_hours,e.heating_starts,e.heat_overshoot):b}
              ${this.canCool||e.cooling_hours>0?this._runTile(`cool`,e.cooling_hours,e.cooling_starts,e.cool_overshoot):b}
              ${this.hasWindowSensor||e.window_hours>0?this._windowTile(e):b}
              ${e.price&&this.showPrice?this._priceTiles(e.price):b}
            </div>
          </div>
        </div>
      </rs-list-card>
    `}_renderComfort(e){let t=this.language,n=e.comfort;if(!n)return v`<div class="comfort">
        ${this._ring([])}
        <p class="pending">${D(`analytics.comfort_pending`,t)}</p>
      </div>`;let r=Math.floor(n.within_pct),i=this.bandSides!==`cool`,a=this.bandSides!==`heat`,o=[[`within`,D(`analytics.comfort_on_target`,t),r]];i&&o.push([`cold`,D(`analytics.comfort_below`,t),n.below_pct]),a&&o.push([`warm`,D(`analytics.comfort_above`,t),n.above_pct]);let s=[];return i&&s.push([`var(--rs-cool)`,n.below_pct]),s.push([`var(--rs-ok)`,n.within_pct]),a&&s.push([`var(--rs-heat)`,n.above_pct]),v`<div class="comfort">
      ${this._ring(s,r)}
      <div class="legend">
        ${o.map(([e,t,n])=>v`<div class="legend-row">
              <i class="key ${e}"></i><span>${t}</span
              ><b>${A(e===`within`?n:Math.round(n))}</b>
            </div>`)}
        ${n.miss_deviation==null?b:v`<div class="miss">
                ${D(`analytics.miss_deviation`,t,{value:this._delta(n.miss_deviation)})}
              </div>`}
      </div>
    </div>`}_ring(e,t){let n=Cs/2-ws/2-2,r=2*Math.PI*n,i=e.filter(([,e])=>e>0),a=i.length>1?2.5:0,o=0,s=i.map(([e,t])=>{let i=t/100*r,s=Math.max(i-a,2),c=y`<circle
        cx=${Cs/2}
        cy=${Cs/2}
        r=${n}
        fill="none"
        stroke=${e}
        stroke-width=${ws}
        stroke-dasharray="${s} ${r}"
        stroke-dashoffset=${-o}
        transform="rotate(-90 ${Cs/2} ${Cs/2})"
      />`;return o+=i,c});return v`<div class="ring" aria-hidden="true">
      <svg width=${Cs} height=${Cs} viewBox="0 0 ${Cs} ${Cs}">
        <circle
          cx=${Cs/2}
          cy=${Cs/2}
          r=${n}
          fill="none"
          stroke="var(--rs-fill-strong)"
          stroke-width=${ws}
        />
        ${s}
      </svg>
      ${t==null?b:v`<div class="ring-center">
              <span class="ring-value">${A(t)}</span>
              <span class="ring-label">${D(`analytics.comfort_within`,this.language)}</span>
            </div>`}
    </div>`}_runTile(e,t,n,r){let i=this.language,a=n>0||t<=0?[D(n===1?`analytics.run`:`analytics.runs`,i,{count:k(n)})]:[];r&&a.push(D(e===`cool`?`analytics.overshoot_cool`:`analytics.overshoot_heat`,i,{value:this._delta(r.mean),max:this._delta(r.max)}));let o=e===`heat`?`heating`:`cooling`;return v`<rs-stat-tile
      .icon=${e===`heat`?`mdi:fire`:`mdi:snowflake`}
      tone=${e}
      .label=${D(e===`heat`?`analytics.heating_period`:`analytics.cooling_period`,i)}
      .value=${Mt(t,this.language)}
      .sub=${a.join(` · `)}
    >
      ${this._strip(bs(this.points,e=>e.mode===o),e===`heat`?`var(--rs-heat)`:`var(--rs-cool)`)}
    </rs-stat-tile>`}_windowTile(e){return v`<rs-stat-tile
      icon="mdi:window-open-variant"
      .label=${D(`analytics.window_open_period`,this.language)}
      .value=${Mt(e.window_hours,this.language)}
    >
      ${this._strip(bs(this.points,e=>e.window_open),`var(--secondary-text-color)`)}
    </rs-stat-tile>`}_priceTiles(e){let t=this.language,n=e.shifted_hours>0?D(`analytics.price_shifted`,t,{value:Mt(e.shifted_hours,this.language)}):``,r=[[`heating`,e.heating_hours],[`cooling`,e.cooling_hours]].filter(([,e])=>Ss.some(t=>(e[t]??0)>0));return r.length===0?n?v`<rs-stat-tile
            icon="mdi:cash-clock"
            .label=${D(`analytics.price`,t)}
            .value=${Mt(e.shifted_hours,this.language)}
            .sub=${D(`analytics.price_shifted_short`,t)}
          ></rs-stat-tile>`:b:r.map(([e,r],i)=>{let a=Ss.reduce((e,t)=>e+(r[t]??0),0),o=e=>`${A(100*(r[e]??0)/a)} ${D(`settings.price_level_${e}`,t)}`,s=Ss.filter(e=>(r[e]??0)>0),c=s.filter(e=>e!==`cheap`).map(o);return i===0&&n&&c.push(n),v`<rs-stat-tile
        icon="mdi:cash-clock"
        .label=${D(e===`heating`?`analytics.price_heating`:`analytics.price_cooling`,t)}
        .value=${o(`cheap`)}
        .sub=${c.join(` · `)}
      >
        <div slot="visual">
          <div class="split">
            ${s.map(e=>v`<i class="level-${e}" style="flex: ${r[e]??0}"></i>`)}
          </div>
          <div class="levels">
            ${s.map(e=>v`<span
                  ><i class="key level-${e}"></i>${D(`settings.price_level_${e}`,t)}</span
                >`)}
          </div>
        </div>
      </rs-stat-tile>`})}_strip(e,t){let n=this.rangeStart,r=Math.max(this.rangeEnd-n,1),i=e=>Math.min(Math.max((e-n)/r*100,0),100),a=Xo(this.hass),o=ns(n,this.rangeEnd,a)?is:rs;return v`<div slot="visual" aria-hidden="true">
      <div class="strip">
        ${e.filter(([e,t])=>t>n&&e<this.rangeEnd).map(([e,n])=>v`<i
                style="left: ${i(e)}%; width: ${i(n)-i(e)}%; background: ${t}"
              ></i>`)}
      </div>
      <div class="axis">
        <span>${o(n,a)}</span><span>${o(this.rangeEnd,a)}</span>
      </div>
    </div>`}_delta(e){return`${k(N(e,this.hass),1)} ${j(this.hass)}`}static{this.styles=[F,l`
      :host {
        display: block;
        margin-bottom: var(--rs-space-4);
      }

      .wrap {
        container-type: inline-size;
        padding: var(--rs-space-2) var(--rs-space-4) var(--rs-space-2);
      }

      .comfort {
        display: flex;
        align-items: center;
        gap: 18px;
        min-width: 0;
      }

      .ring {
        position: relative;
        flex: none;
        width: ${Cs}px;
        height: ${Cs}px;
      }

      .ring svg {
        display: block;
      }

      .ring-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
      }

      .ring-value {
        font-size: 28px;
        font-weight: 300;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
      }

      .ring-label {
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .pending {
        margin: 0;
        font-size: 13px;
        line-height: 1.5;
        color: var(--secondary-text-color);
      }

      .legend {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        flex: 1;
        font-size: 13px;
      }

      .legend-row {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .legend-row b {
        margin-left: auto;
        padding-left: 10px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .miss {
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }

      .key {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        flex: none;
      }

      .key.within {
        background: var(--rs-ok);
      }
      .key.cold {
        background: var(--rs-cool);
      }
      .key.warm {
        background: var(--rs-heat);
      }

      .tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
        gap: 10px;
        margin-top: var(--rs-space-4);
      }

      @container (min-width: 860px) {
        .body {
          display: grid;
          grid-template-columns: minmax(280px, 330px) minmax(0, 1fr);
          gap: var(--rs-space-4);
          align-items: center;
        }

        .tiles {
          margin-top: 0;
        }
      }

      @container (max-width: 400px) {
        .tiles {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .comfort {
          gap: var(--rs-space-3);
        }
      }

      .strip {
        position: relative;
        height: 10px;
        border-radius: 5px;
        background: var(--rs-fill);
        overflow: hidden;
      }

      .strip i {
        position: absolute;
        top: 0;
        bottom: 0;
        min-width: 2px;
        border-radius: 2px;
      }

      .axis {
        display: flex;
        justify-content: space-between;
        gap: var(--rs-space-2);
        margin-top: 3px;
        font-size: 10px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .levels {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 10px;
        margin-top: 3px;
        font-size: 10px;
        color: var(--secondary-text-color);
      }

      .levels span {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      .levels .key {
        width: 8px;
        height: 8px;
        border-radius: 2px;
      }

      .split {
        display: flex;
        gap: 2px;
        height: 10px;
        border-radius: 5px;
        overflow: hidden;
      }

      .split i {
        min-width: 3px;
      }

      .level-cheap {
        background: var(--rs-ok);
      }
      .level-normal {
        background: color-mix(in srgb, var(--secondary-text-color) 50%, transparent);
      }
      .level-expensive {
        background: var(--rs-err);
      }
    `]}};I([w({attribute:!1})],Es.prototype,`hass`,void 0),I([w({attribute:!1})],Es.prototype,`stats`,void 0),I([w({attribute:!1})],Es.prototype,`points`,void 0),I([w({type:Number})],Es.prototype,`rangeStart`,void 0),I([w({type:Number})],Es.prototype,`rangeEnd`,void 0),I([w({type:String})],Es.prototype,`bandSides`,void 0),I([w({type:Boolean})],Es.prototype,`canHeat`,void 0),I([w({type:Boolean})],Es.prototype,`canCool`,void 0),I([w({type:Boolean})],Es.prototype,`hasWindowSensor`,void 0),I([w({type:Boolean})],Es.prototype,`showPrice`,void 0),I([w({type:String})],Es.prototype,`language`,void 0),Es=I([C(`rs-analytics-summary`)],Es);var Ds={veryDry:30,dry:40,humid:60,veryHumid:70},Os=20,ks=80;function As(e){return e<Ds.veryDry?`very_dry`:e<Ds.dry?`dry`:e<=Ds.humid?`good`:e<=Ds.veryHumid?`humid`:`very_humid`}function js(e,t){let n=As(e);return n===`good`?t.good:n===`dry`||n===`humid`?t.fair:t.poor}function Ms(e,t,n){let r=[],i=t.length>0?t[0][0]:0,a=null;for(let[e,o]of t){let t=js(o,n);t!==a&&(a!==null&&r.push({gte:i,lt:e,color:a}),i=e,a=t)}return a!==null&&r.push({gte:i,lte:t[t.length-1][0],color:a}),{type:`piecewise`,show:!1,seriesId:e,dimension:0,pieces:r}}function Ns(e,t){let n=Os,r=ks;for(let t of e)t.humidity!=null&&(n=Math.min(n,t.humidity),r=Math.max(r,t.humidity));return{type:`value`,gridIndex:t,min:Math.max(Math.floor(n/20)*20,0),max:Math.min(Math.ceil(r/20)*20,100),interval:20}}var Ps=[{id:`override`,color:`rgb(233, 30, 99)`,label:`analytics.reason_group.override`,reasons:[`override`]},{id:`absence`,color:`rgb(96, 125, 139)`,label:`analytics.reason_group.absence`,reasons:[`vacation`,`away`,`vacant`]},{id:`mold`,color:`rgb(121, 85, 72)`,label:`analytics.reason_group.mold`,reasons:[`mold`]}],Fs={override:`analytics.reason.override`,vacation:`analytics.reason.vacation`,away:`analytics.reason.away`,vacant:`analytics.reason.vacant`,mold:`analytics.reason.mold`,price:`analytics.reason.price`},Is=e=>e!=null&&e in Fs;function Ls(e){let t=Is(e.target_reason)?[e.target_reason]:[];return e.price_shift&&t.push(`price`),(e.mold_boost??0)>0&&t.push(`mold`),t}var Rs=108e5,zs=`rgb(233, 30, 99)`,Bs=300,Vs=22,Hs=24,Us=24,Ws={outdoor:{height:68,series:`outdoor_temp`},humidity:{height:84,series:`humidity`},co2:{height:68,series:`co2`},price:{height:68,series:`price`}},Gs=[`outdoor`,`humidity`,`co2`,`price`],Ks=`rgb(128, 128, 128)`,qs=.5,Js=100,Ys=56,Xs=28,Zs=`rgba(128, 128, 128, 0.6)`,Qs=.06,$s={temp:`#212121`,prediction:`#727272`,target:`#4caf50`,heat:`#ff8100`,cool:`#2b9af9`,neutral:`#727272`};function ec(e,t,n){return{dataZoom:[{id:`dataZoom`,type:`inside`,xAxisIndex:e,filterMode:`none`,zoomOnMouseWheel:t?!0:`ctrl`,moveOnMouseWheel:!t&&`shift`,moveOnMouseMove:t&&n,preventDefaultMouseMove:t&&n}],toolbox:{show:!t,top:2**53-1,left:2**53-1,feature:{dataZoom:{show:!0,xAxisIndex:e,yAxisIndex:!1,filterMode:`none`,showTitle:!1}},iconStyle:{opacity:0}}}}var tc={main:`analytics.temperature`,outdoor:`analytics.panel_outdoor`,humidity:`analytics.humidity`,co2:`analytics.co2`,price:`analytics.price`};function nc(e,t,n){let r=D(tc[e],t),i=e===`humidity`?`%`:e===`co2`?`ppm`:e===`price`?n.price:n.temp;return i?`${r} (${i})`:r}function rc(e){let t=ac(e);return[Vs,...e.map((n,r)=>t-Us-oc(e.slice(r+1))-Ws[n].height)]}function ic(e,t){let n=[],r=e.filter(e=>e.price!=null),i=r.length>0?r[0].ts*1e3:0,a=null;for(let e of r){let r=t[e.price_level===`cheap`||e.price_level===`expensive`?e.price_level:`normal`];r!==a&&(a!==null&&n.push({gte:i,lt:e.ts*1e3,color:a}),i=e.ts*1e3,a=r)}return a!==null&&n.push({gte:i,lte:r[r.length-1].ts*1e3,color:a}),{type:`piecewise`,show:!1,seriesId:`price`,dimension:0,pieces:n}}function ac(e){return e.length===0?Bs:274+oc(e)+Us}function oc(e){return e.reduce((e,t)=>e+Ws[t].height+Hs,0)}function sc(e,t){return Gs.filter(n=>{let r=Ws[n].series;return!t.has(r)&&e.some(e=>e.id===r)})}function cc(e,t){return e.flatMap(e=>{let{panel:n,...r}=e;if(n==null)return[r];let i=t.indexOf(n)+1;return i>0?[{...r,xAxisIndex:i,yAxisIndex:i}]:[]})}function lc(e,t){let n=[];return e.forEach((r,i)=>{let a=r.ts*1e3,o=t(r);if(o==null){n.push([a,null]);return}let s=e[i+1],c=s?s.ts*1e3:a,l=Math.min(c,a+ys);n.push([a,o]),l>a&&(l<c||t(s)!==o)&&n.push([l,o],[l,null])}),n}var uc=e=>e.some(([,e])=>e!=null);function dc(e,t,n,r){let i={stack:e,step:`end`,showSymbol:!1,lineStyle:{width:0},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1,silent:!0};return[{...i,id:`${e}_base`,type:`line`,name:``,data:t},{...i,id:e,type:`line`,...r,data:n}]}function fc(e,t){let{hass:n,language:r,chartAnchor:i,forecast:a,isOutdoor:o,targetBand:s}=t,c=t.colors??$s,l=e=>M(e,n),u=[],d=[],f=[],p=[],m=[],h=[],ee=[],g=[],te=[],ne=[],re=[],ie=[],ae=[],oe=[],se=N(qs,n),ce=N(Js,n),le=e=>{let t=e.ts*1e3,n=s!==`cool`&&e.heat_target!=null?l(e.heat_target)-se:null,r=s!==`heat`&&e.cool_target!=null?l(e.cool_target)+se:null,i=s===`cool`?r==null?null:r-ce:n,a=s===`heat`?n==null?null:n+ce:r;i!=null&&a!=null&&a>=i?(te.push([t,i]),ne.push([t,a-i])):(te.push([t,null]),ne.push([t,null])),re.push([t,n==null?null:n-ce]),ie.push([t,n==null?null:ce]),ae.push([t,r]),oe.push([t,r==null?null:ce])};for(let t of e){let e=t.ts*1e3;t.room_temp!==null&&u.push([e,l(t.room_temp)]),!o&&t.target_temp!==null&&d.push([e,l(t.target_temp)]),o||p.push([e,t.predicted_temp==null?null:l(t.predicted_temp)]),t.outdoor_temp!==null&&m.push([e,l(t.outdoor_temp)]),!o&&t.device_setpoint!=null&&h.push([e,l(t.device_setpoint)]),t.humidity!=null&&ee.push([e,t.humidity]),t.co2!=null&&g.push([e,t.co2]),s&&!o&&le(t)}for(let e of a??[]){let t=e.ts*1e3;!o&&e.target_temp!==null&&d.push([t,l(e.target_temp)]),!o&&e.predicted_temp!==null&&f.push([t,l(e.predicted_temp)]),s&&!o&&le(e)}let _=[{id:`room_temp`,type:`line`,name:D(`analytics.temperature`,r),color:c.temp,data:u,showSymbol:!1,smooth:!0,lineStyle:{width:2},yAxisIndex:0}];if(!o){_.push({id:`target_temp`,type:`line`,name:D(`analytics.target`,r),color:c.target,data:d,showSymbol:!1,smooth:!1,step:`end`,lineStyle:{width:2,type:`dashed`},yAxisIndex:0});for(let t of Ps){let n=lc(e,e=>e.target_temp!=null&&Ls(e).some(e=>t.reasons.includes(e))?l(e.target_temp):null);uc(n)&&_.push({id:`target_reason_${t.id}`,type:`line`,name:D(t.label,r),color:t.color,data:n,showSymbol:!1,lineStyle:{width:3},yAxisIndex:0,connectNulls:!1})}}uc(ne)&&_.push(...dc(`target_band`,te,ne,{name:D(`analytics.target_band`,r),color:c.target,areaStyle:{color:c.target,opacity:.1}}));for(let[e,t,n,r]of[[`cold`,re,ie,c.cool],[`warm`,ae,oe,c.heat]])uc(n)&&_.push(...dc(`target_band_${e}`,t,n,{name:``,areaStyle:{color:r,opacity:.07}}));p.some(([,e])=>e!==null)&&_.push({id:`backtest_temp`,type:`line`,name:D(`analytics.backtest`,r),color:c.neutral,data:p,showSymbol:!1,connectNulls:!1,lineStyle:{width:1.5,type:`dashed`,opacity:.8},yAxisIndex:0}),f.length>0&&_.push({id:`predicted_temp`,type:`line`,name:D(`analytics.prediction`,r),color:c.prediction,data:f,showSymbol:!1,smooth:!0,lineStyle:{width:2,type:`dotted`},yAxisIndex:0}),h.length>0&&_.push({id:`device_target`,type:`line`,name:D(`analytics.device_setpoint`,r),color:`rgb(156, 39, 176)`,data:h,showSymbol:!1,smooth:!1,step:`end`,lineStyle:{width:1,type:`dashed`},yAxisIndex:0}),g.length>0&&_.push({id:`co2`,type:`line`,name:D(`analytics.co2`,r),color:c.neutral,data:g,showSymbol:!1,smooth:!0,lineStyle:{width:1.5},panel:`co2`}),m.length>0&&_.push({id:`outdoor_temp`,type:`line`,name:D(`analytics.outdoor`,r),color:c.neutral,data:m,showSymbol:!1,smooth:!0,lineStyle:{width:1.5},panel:`outdoor`});let ue=t=>lc(e,e=>t(e)?999:null),de=ue(e=>e.mode===`heating`),fe=ue(e=>e.mode===`cooling`),pe=ue(e=>e.window_open),me=uc(de),he=uc(fe),ge=uc(pe);if(me&&_.push({id:`heating_events`,type:`line`,name:D(`analytics.heating_period`,r),color:c.heat,data:de,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.heat,opacity:.55,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),he&&_.push({id:`cooling_events`,type:`line`,name:D(`analytics.cooling_period`,r),color:c.cool,data:fe,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.cool,opacity:.55,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),ge&&_.push({id:`window_events`,type:`line`,name:D(`analytics.window_open_period`,r),color:c.neutral,data:pe,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.neutral,opacity:.12,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),ee.length>0){_.push({id:`humidity`,type:`line`,name:D(`analytics.humidity`,r),color:zs,data:ee,showSymbol:!1,smooth:!0,lineStyle:{width:2},panel:`humidity`});let e=t.rangeStart,n=i+Rs,a=Ds.humid-Ds.dry;_.push({id:`humidity_band_base`,type:`line`,name:``,data:[[e,Ds.dry],[n,Ds.dry]],stack:`humidity_band`,showSymbol:!1,lineStyle:{width:0},tooltip:{show:!1},silent:!0,z:-1,panel:`humidity`},{id:`humidity_band`,type:`line`,name:``,data:[[e,a],[n,a]],stack:`humidity_band`,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:`rgba(76, 175, 80, 0.12)`},tooltip:{show:!1},silent:!0,z:-1,panel:`humidity`}),_.push({id:`humidity_limits`,type:`line`,name:``,color:`rgba(128, 128, 128, 0.6)`,data:[[e,Ds.dry],[n,Ds.dry],[n,null],[e,Ds.humid],[n,Ds.humid]],showSymbol:!1,lineStyle:{width:1,type:`dashed`},panel:`humidity`,tooltip:{show:!1},silent:!0,connectNulls:!1,z:-1})}let _e=e.flatMap(e=>e.price==null?[]:[[e.ts*1e3,e.price]]);_e.length>0&&t.showPrice!==!1&&!o&&_.push({id:`price`,type:`line`,name:D(`analytics.price`,r),color:Ks,data:_e,showSymbol:!1,step:`end`,lineStyle:{width:2},areaStyle:{opacity:.15,origin:`start`},panel:`price`});let ve={type:`line`,name:``,color:Zs,data:[[i,-999],[i,999]],showSymbol:!1,lineStyle:{width:1,type:`dashed`},tooltip:{show:!1},z:-2};for(let e of Gs)_.some(t=>t.panel===e)&&(ge&&_.push({..._.find(e=>e.id===`window_events`),id:`window_events_${e}`,panel:e}),_.push({...ve,id:`now_marker_${e}`,panel:e}));return _.push({...ve,id:`now_marker`,yAxisIndex:0}),_}function pc(e,t,n){let r=t+(n-t)*Qs;return e.map(e=>e.id===`heating_events`||e.id===`cooling_events`?{...e,data:e.data.map(([e,t])=>[e,t==null?null:r])}:e)}function mc(e,t,n){let{hass:r,language:i,chartAnchor:a,rangeStart:o,rangeEnd:s}=n,c=n.panels??[],l=j(r),u={type:`value`,axisLabel:hc(l,r)};if(e.length>0){let t=1/0,n=-1/0;for(let r of e)r<t&&(t=r),r>n&&(n=r);let r=n-t,i=Math.max(r*.1,.5);u.min=Math.floor(t-i),u.max=Math.ceil(n+i)}let d={type:`time`,min:o,max:Math.abs(s-Date.now())<36e5?a+Rs:s};return{...c.length>0?{xAxis:[{...d,axisLabel:{show:!1},axisTick:{show:!1}},...c.map((e,t)=>({...d,gridIndex:t+1,...t<c.length-1?{axisLabel:{show:!1},axisTick:{show:!1}}:{}}))],yAxis:[u,...c.map((e,i)=>vc(e,t,i+1,r,n.priceUnit??``))],axisPointer:{link:[{xAxisIndex:`all`}]},grid:[{top:Vs,left:Ys,right:Xs,bottom:Us+oc(c),outerBoundsMode:`none`},...c.map((e,t)=>({left:Ys,right:Xs,bottom:Us+oc(c.slice(t+1)),height:Ws[e].height,outerBoundsMode:`none`}))]}:{xAxis:d,yAxis:u,grid:{top:Vs,left:10,right:10,bottom:5,containLabel:!0}},...ec(c.map((e,t)=>t+1).concat(0),n.touch??!1,n.zoomed??!1),tooltip:{trigger:`axis`,axisPointer:{snap:!1},valueFormatter:e=>e==null?``:`${k(e,1)}\u00A0${l}`,formatter:e=>{if(!Array.isArray(e)||e.length===0)return``;let a=Xo(r),c=(ns(o,s,a)?is:as)(e[0].value[0],a),u=n.hidden??new Set,d=`<div style="font-weight:500;margin-bottom:4px">${c}</div>`,f=new Map,p=e=>Gs.find(t=>Ws[t].series===e)??`main`,m=null,h=null,ee=e[0].value[0]/1e3,g=null,te=1/0;for(let e of t){let t=Math.abs(e.ts-ee);t<te&&(te=t,g=e)}for(let t of e){let e=t.seriesId??``;if(e.endsWith(`_events`)||e.startsWith(`target_band`)||e.startsWith(`target_reason_`)||e.startsWith(`humidity_band`)||e===`humidity_limits`||u.has(e))continue;let r=t.value?.[1];if(r==null)continue;let a=`${k(r,1)}\u00A0${l}`;if(e===`humidity`){let e=As(r);a=`${Math.round(r)}\u00A0%`,e!==`good`&&(a+=` (${D(`analytics.humidity_${e}`,i)})`)}if(e===`co2`&&(a=`${k(r,0)} ppm`),e===`price`){a=new Intl.NumberFormat(O,{maximumSignificantDigits:4}).format(r),n.priceUnit&&(a+=`\u00A0${n.priceUnit}`);let e=g?.price_level;(e===`cheap`||e===`normal`||e===`expensive`)&&(a+=` (${D(`settings.price_level_${e}`,i)})`)}if(e===`target_temp`&&g){let e=Ls(g).map(e=>D(Fs[e],i));e.length>0&&(a+=` (${e.join(`, `)})`)}let o=p(e),s=f.get(o)??[];s.push(`<div>${t.color?`<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${t.color};margin-right:6px"></span>`:``}${t.seriesName}: ${a}</div>`),f.set(o,s),t.seriesId===`room_temp`&&(m=r),t.seriesId===`backtest_temp`&&(h=r)}if(d+=(f.get(`main`)??[]).join(``),m!==null&&h!==null){let e=m-h,t=e>=0?`+`:``;d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px">${D(`analytics.backtest_delta`,i)}: ${t}${k(e,2)}\u00A0${l}</div>`}for(let e of Gs){let t=f.get(e);t&&(d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px">${t.join(``)}</div>`)}if(g){let e=[];if(g.mode===`heating`){let t=g.heating_power;t!=null&&t>0&&t<100?e.push(`${D(`analytics.heating_period`,i)} ${A(t)}`):e.push(D(`analytics.heating_period`,i))}else g.mode===`cooling`&&e.push(D(`analytics.cooling_period`,i));g.window_open&&e.push(D(`analytics.window_open_period`,i)),e.length>0&&(d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px;opacity:0.75">${e.join(` · `)}</div>`),g.blind_position!=null&&(d+=`<div style="opacity:0.75">${D(`analytics.blind_position`,i)} ${A(g.blind_position)}</div>`)}let ne=document.createElement(`div`);return ne.innerHTML=d,ne}}}}function hc(e,t,n={}){let r=new Intl.NumberFormat(O,{maximumFractionDigits:1,...n});return{formatter:t=>e?`${r.format(t)}\u00A0${e}`:r.format(t)}}function gc(e,t,n){let r=e.map(e=>e.outdoor_temp).filter(e=>e!=null).map(e=>M(e,n)),i=r.length>0?r.reduce((e,t)=>Math.min(e,t)):0,a=r.length>0?r.reduce((e,t)=>Math.max(e,t)):10;return{type:`value`,gridIndex:t,min:Math.floor(i-1),max:Math.ceil(a+1),splitNumber:2,axisLabel:hc(j(n),n)}}function _c(e,t,n){let r=e.reduce((e,t)=>t.co2==null?e:Math.max(e,t.co2),1e3),i=Math.ceil(r/500)*500;return{type:`value`,gridIndex:t,min:400,max:i,interval:(i-400)/2,axisLabel:hc(``,n,{maximumFractionDigits:0})}}function vc(e,t,n,r,i){if(e===`humidity`)return{...Ns(t,n),axisLabel:hc(`%`,r)};if(e===`outdoor`)return gc(t,n,r);if(e===`co2`)return _c(t,n,r);let a=t.map(e=>e.price).filter(e=>e!=null),o=a.length>0?a.reduce((e,t)=>Math.min(e,t)):0,s=a.length>0?a.reduce((e,t)=>Math.max(e,t)):1,c=Math.max(s-o,Math.abs(s)*.1,1e-6),l=10**Math.floor(Math.log10(c));return{type:`value`,gridIndex:n,min:Math.floor(o/l)*l,max:Math.ceil(s/l)*l,splitNumber:2,axisLabel:hc(i.split(`/`)[0].trim(),r,{maximumFractionDigits:void 0,maximumSignificantDigits:3})}}S(),E(),L();var yc={target_band_base:`target_temp`,target_band:`target_temp`,target_band_cold_base:`target_temp`,target_band_cold:`target_temp`,target_band_warm_base:`target_temp`,target_band_warm:`target_temp`,humidity_limits:`humidity`,humidity_band_base:`humidity`,humidity_band:`humidity`},bc=(e,t=!1)=>e.startsWith(`window_events_`)?`window_events`:t&&e===`backtest_temp`?`predicted_temp`:yc[e]??e,xc=(e,t=!1)=>!(e in yc)&&!(t&&e===`backtest_temp`)&&!e.startsWith(`window_events_`)&&!e.startsWith(`now_marker`),Sc=e=>e.some(e=>e.id===`predicted_temp`),Cc=class extends x{constructor(...e){super(...e),this.data=null,this.rangeStart=0,this.rangeEnd=0,this.chartAnchor=0,this.language=`en`,this.isOutdoor=!1,this.targetBand=null,this.showPrice=!1,this._hiddenSeries=new Set([`device_target`]),this._chartInfoExpanded=!1,this._zoomed=!1,this._touch=matchMedia(`(pointer: coarse)`).matches,this._chart=null}updated(e){super.updated(e),this._armZoom()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._armRetry),this._chart=null}_armZoom(e=0){clearTimeout(this._armRetry);let t=this.renderRoot.querySelector(`ha-chart-base`),n=t?.chart;n?(n!==this._chart&&(this._chart=n,n.on(`datazoom`,()=>{let e=n.getOption().dataZoom?.find(e=>e.id===`dataZoom`);this._zoomed=!!e&&(e.start>0||e.end<100)})),this._touch||n.dispatchAction({type:`takeGlobalCursor`,key:`dataZoomSelect`,dataZoomSelectActive:!0})):t&&e<20&&(this._armRetry=window.setTimeout(()=>this._armZoom(e+1),150))}render(){let e=this.language,t=this.data?[...this.data.history,...this.data.detail]:[],n=[...t,...this.data?.forecast??[]],r={hass:this.hass,language:e,chartAnchor:this.chartAnchor,rangeStart:this.rangeStart,rangeEnd:this.rangeEnd,forecast:this.data?.forecast,isOutdoor:this.isOutdoor,targetBand:this.targetBand,priceUnit:this.data?.price_unit??``,touch:this._touch,zoomed:this._zoomed,colors:this._chartColors(),hidden:this._hiddenSeries,showPrice:this.showPrice},i=t.length>0?fc(t,r):[],a=sc(i,this._hiddenSeries);r.panels=a;let o=[],s=[],c=cc(i,a),l=Sc(i),u=c.map(e=>{let t=e.id,n=e.lineStyle||{},r=!t.endsWith(`_events`)&&!t.startsWith(`target_band`)&&t!==`now_marker`&&!e.xAxisIndex;if(r&&t!==`device_target`)for(let t of e.data)t&&t[1]!=null&&s.push(t[1]);if(this._hiddenSeries.has(bc(t,l))){let t={...e,lineStyle:{...n,width:0,opacity:0}};return e.areaStyle&&(t.areaStyle={...e.areaStyle,opacity:0}),t}if(r)for(let t of e.data)t&&t[1]!=null&&o.push(t[1]);let i={...e,lineStyle:{...n,opacity:1}};if(e.areaStyle){let t=e.areaStyle;i.areaStyle={...t,opacity:t.opacity??1}}return i}),d=mc(o.length>0?o:s,n,r),f=Array.isArray(d.yAxis)?d.yAxis[0]:d.yAxis,p=f.min!=null&&f.max!=null?pc(u,f.min,f.max):u.filter(e=>e.id!==`heating_events`&&e.id!==`cooling_events`),m=[],h=u.find(e=>e.id===`humidity`);h&&m.push(Ms(`humidity`,h.data,this._humidityColors())),a.includes(`price`)&&m.push(ic(t,this._priceColors())),m.length>0&&(d.visualMap=m);let ee=rc(a);return v`
      <rs-list-card unclipped .heading=${D(`analytics.history_chart`,e)}>
        <rs-info-icon
          slot="header-extras"
          disclosure
          .label=${D(`analytics.chart_info_title`,e)}
          .expanded=${this._chartInfoExpanded}
          @info-toggle=${()=>{this._chartInfoExpanded=!this._chartInfoExpanded}}
        ></rs-info-icon>
        ${this._chartInfoExpanded?v`<div class="chart-info-panel">
                ${this._renderMarkdown(D(`analytics.chart_info_body`,e,{tolerance:`${k(N(.5,this.hass),1)} ${j(this.hass)}`}))}
              </div>`:b}
        ${t.length>0?v`
                <div class="chart-wrap">
                  <ha-chart-base
                    .hass=${this.hass}
                    .data=${p}
                    .options=${d}
                    .height=${`${ac(a)}px`}
                    style="height: ${ac(a)}px; --chart-max-height: ${ac(a)}px"
                  ></ha-chart-base>
                  ${[`main`,...a].map((t,n)=>v`<div class="panel-title" style="top: ${ee[n]-17}px">
                        ${nc(t,e,{temp:j(this.hass),price:this.data?.price_unit??``})}
                      </div>`)}
                </div>
                ${this._renderSeriesLegend(i)}
                <div class="zoom-hint">
                  ${D(this._touch?`analytics.zoom_hint_touch`:`analytics.zoom_hint`,e)}
                </div>
              `:v`<div class="chart-empty">
                <ha-icon icon="mdi:chart-line"></ha-icon>
                <span>${D(`analytics.no_data`,e)}</span>
              </div>`}
      </rs-list-card>
    `}_renderSeriesLegend(e){let t=Sc(e),n=e.filter(e=>xc(e.id,t)&&e.name),{good:r,fair:i,poor:a}=this._humidityColors();return v`
      <div class="series-legend">
        ${n.map(e=>{let t=e.id,n=this._hiddenSeries.has(t);return v`
            <button
              type="button"
              class="legend-item ${n?`legend-hidden`:``}"
              aria-pressed=${n?`false`:`true`}
              @click=${()=>this._toggleSeries(t)}
            >
              <span
                class="legend-dot"
                style="background: ${t===`humidity`?`linear-gradient(90deg, ${r} 0 50%, ${i} 50% 75%, ${a} 75%)`:e.color}"
              ></span>
              ${e.name}
            </button>
          `})}
      </div>
    `}_chartColors(){let e=getComputedStyle(this),t=(t,n)=>e.getPropertyValue(t).trim()||n;return{temp:t(`--primary-text-color`,`#212121`),prediction:t(`--primary-color`,`#03a9f4`),target:t(`--success-color`,`#4caf50`),heat:t(`--rs-heat`,`#ff8100`),cool:t(`--rs-cool`,`#2b9af9`),neutral:t(`--secondary-text-color`,`#727272`)}}_priceColors(){let e=getComputedStyle(this),t=(t,n)=>e.getPropertyValue(t).trim()||n;return{cheap:t(`--success-color`,`#4caf50`),normal:t(`--secondary-text-color`,`#8a8a8a`),expensive:t(`--error-color`,`#db4437`)}}_humidityColors(){let e=getComputedStyle(this),t=(t,n)=>e.getPropertyValue(t).trim()||n;return{good:t(`--success-color`,`#4caf50`),fair:t(`--warning-color`,`#ffa600`),poor:t(`--error-color`,`#db4437`)}}_renderMarkdown(e){return e.split(`

`).map(e=>v`<p>
          ${e.split(/(\*\*.*?\*\*)/).map(e=>e.startsWith(`**`)&&e.endsWith(`**`)?v`<strong>${e.slice(2,-2)}</strong>`:e)}
        </p>`)}_toggleSeries(e){let t=new Set(this._hiddenSeries);t.has(e)?t.delete(e):t.add(e),this._hiddenSeries=t}static{this.styles=[F,l`
      :host {
        display: block;
        margin-bottom: var(--rs-space-4);
      }

      .chart-wrap {
        position: relative;
      }

      /* Heading of each plot below the temperature, in the gap above it (chart-builder PANEL_GAP) */
      .panel-title {
        position: absolute;
        left: 56px;
        font-size: 11px;
        line-height: 14px;
        color: var(--secondary-text-color);
        pointer-events: none;
      }

      .chart-info-panel {
        margin: 8px 16px 4px;
        padding: 12px 14px;
        border-radius: var(--rs-radius-sm);
        background: var(--rs-fill);
        font-size: 13px;
        line-height: 1.6;
        color: var(--secondary-text-color);
      }

      .chart-info-panel p {
        margin: 0 0 8px;
      }

      .chart-info-panel p:last-child {
        margin-bottom: 0;
      }

      .chart-info-panel strong {
        color: var(--primary-text-color);
      }

      .zoom-hint {
        padding: 0 16px 12px;
        font-size: 12px;
        text-align: center;
        color: var(--secondary-text-color);
      }

      .series-legend {
        display: flex;
        justify-content: center;
        gap: 6px;
        padding: 8px 16px 4px;
        flex-wrap: wrap;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border: none;
        border-radius: 12px;
        background: transparent;
        color: var(--primary-text-color);
        font-size: 12px;
        font-family: inherit;
        cursor: pointer;
        transition: opacity 0.2s;
      }

      .legend-item:hover {
        background: var(--rs-fill);
      }

      .legend-item:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .legend-item.legend-hidden {
        opacity: 0.35;
      }

      .legend-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .chart-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 200px;
        gap: 8px;
        color: var(--secondary-text-color);
        opacity: 0.5;
        --mdc-icon-size: 40px;
        font-size: 13px;
      }
    `]}};I([w({attribute:!1})],Cc.prototype,`hass`,void 0),I([w({attribute:!1})],Cc.prototype,`data`,void 0),I([w({type:Number})],Cc.prototype,`rangeStart`,void 0),I([w({type:Number})],Cc.prototype,`rangeEnd`,void 0),I([w({type:Number})],Cc.prototype,`chartAnchor`,void 0),I([w({type:String})],Cc.prototype,`language`,void 0),I([w({type:Boolean})],Cc.prototype,`isOutdoor`,void 0),I([w({attribute:!1})],Cc.prototype,`targetBand`,void 0),I([w({type:Boolean})],Cc.prototype,`showPrice`,void 0),I([T()],Cc.prototype,`_hiddenSeries`,void 0),I([T()],Cc.prototype,`_chartInfoExpanded`,void 0),I([T()],Cc.prototype,`_zoomed`,void 0),Cc=I([C(`rs-analytics-chart`)],Cc),S(),E(),L();var wc=Array.from({length:24},(e,t)=>t),Tc=[0,6,12,18],Ec=190,Dc=300,Oc=(e,t)=>`color-mix(in srgb, var(${e}) ${Math.round(30+70*Math.sqrt(t))}%, var(--rs-idle))`,kc=class extends x{constructor(...e){super(...e),this.rhythm=null,this.rangeStart=0,this.rangeEnd=0,this.language=`en`,this.canHeat=!0,this.canCool=!1,this.hasWindowSensor=!1,this.bandSides=`both`,this._touch=matchMedia(`(pointer: coarse)`).matches,this._view=`activity`,this._tapped=!1,this._popupPressed=!1,this._selected=null,this._closeOnOutside=e=>{e.composedPath().includes(this)||(this._popupPressed=!1,this._selected=null)}}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this._closeOnOutside)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this._closeOnOutside)}render(){let e=this.rhythm?.days;if(!e?.length)return b;let t=this.language,n=e.some(e=>e.within!=null),r=n?this._view:`activity`;return v`
      <rs-list-card unclipped .heading=${D(`analytics.rhythm`,t)}>
        <div class="bar">
          <span class="period"
            >${this._formatDay(e[e.length-1].date,{day:`numeric`,month:`short`})} –
            ${this._formatDay(e[0].date,{day:`numeric`,month:`short`})}</span
          >
          ${n?v`<rs-segmented
                  size="sm"
                  wrap
                  .label=${D(`analytics.rhythm_view`,t)}
                  .options=${[{value:`activity`,label:D(`analytics.rhythm_activity`,t)},{value:`comfort`,label:D(`analytics.rhythm_comfort`,t)}]}
                  .value=${r}
                  @value-changed=${this._onView}
                ></rs-segmented>`:b}
        </div>
        <div class="grid-wrap">
          <div
            class="grid"
            role="group"
            tabindex="0"
            aria-label=${D(`analytics.rhythm`,t)}
            @pointermove=${this._onPointer}
            @pointerdown=${this._onPointer}
            @pointerleave=${this._onPointerLeave}
            @keydown=${t=>this._onKey(t,e.length)}
            @blur=${()=>{this._popupPressed||(this._selected=null)}}
          >
            <span></span>
            ${Tc.map(e=>v`<span class="hour-label" style="grid-column: ${e+2} / span 6"
                  >${this._formatHour(e)}</span
                >`)}
            <span></span>
            ${e.map((e,t)=>this._renderRow(e,t,r))}
          </div>
          ${this._selected?this._renderPopup(e):b}
        </div>
        <div class="foot">
          ${this._renderLegend(r,e)}
          <div>
            ${D(this._touch?`analytics.rhythm_hint_touch`:`analytics.rhythm_hint`,t)}
          </div>
          <div class="sr-only" aria-live="polite">${this._selected?this._when(e):``}</div>
        </div>
      </rs-list-card>
    `}_renderRow(e,t,n){let r=Xo(this.hass),i=e.date>=$o(this.rangeStart,r)&&e.date<=$o(this.rangeEnd,r);return v`
      <button
        class="day-label ${i?`in-range`:``}"
        aria-pressed=${i?`true`:`false`}
        @click=${()=>this._selectDay(e.date)}
      >
        ${this._formatDay(e.date,{weekday:`short`,day:`numeric`})}
      </button>
      ${wc.map(r=>{let i=this._selected?.row===t&&this._selected.hour===r,a=n===`activity`?this._activityColor(e,r):this._comfortColor(e,r),o=n===`activity`&&(e.window[r]??0)>0;return v`<span
          @click=${t=>this._onCellClick(t,e.date)}
          class="cell ${i?`selected`:``} ${o?`window`:``}"
          data-row=${t}
          data-hour=${r}
          style=${a?`background: ${a}`:``}
        ></span>`})}
      <span class="day-total">${this._rowTotal(e,n)}</span>
    `}_activityColor(e,t){let n=e.heat[t],r=e.cool[t];return n==null||r==null?null:n===0&&r===0?`var(--rs-idle)`:n>=r?Oc(`--rs-warm`,n):Oc(`--rs-cold`,r)}_comfortColor(e,t){let n=e.below[t],r=e.above[t];return n==null||r==null?null:n===0&&r===0?`var(--rs-on-target)`:n>=r?Oc(`--rs-cold`,n):Oc(`--rs-warm`,r)}_rowTotal(e,t){if(t===`activity`){let t=e=>e.reduce((e,t)=>e+(t??0),0),n=t(e.heat)+t(e.cool);return n>0?Mt(n,this.language):``}return e.within==null?``:A(Math.floor(e.within*100))}_renderLegend(e,t){let n=this.language;if(e===`activity`){let e=e=>t.some(t=>t[e].some(e=>!!e));return v`<div class="legend">
        ${this.canHeat||e(`heat`)?v`<span><i class="key warm"></i>${D(`analytics.heating_period`,n)}</span>`:b}
        ${this.canCool||e(`cool`)?v`<span><i class="key cold"></i>${D(`analytics.cooling_period`,n)}</span>`:b}
        ${this.hasWindowSensor||e(`window`)?v`<span
                ><i class="key window-key"></i>${D(`analytics.window_open_period`,n)}</span
              >`:b}
      </div>`}return v`<div class="legend">
      ${this.bandSides===`cool`?b:v`<span><i class="key cold"></i>${D(`analytics.comfort_below`,n)}</span>`}
      <span><i class="key ok"></i>${D(`analytics.comfort_on_target`,n)}</span>
      ${this.bandSides===`heat`?b:v`<span><i class="key warm"></i>${D(`analytics.comfort_above`,n)}</span>`}
    </div>`}_when(e){let{row:t,hour:n}=this._selected,r=e[t];return r?`${this._formatDay(r.date,{weekday:`short`,day:`numeric`,month:`short`})} · ${this._formatHour(n)}–${this._formatHour((n+1)%24)}`:``}_renderPopup(e){let t=this.language,{row:n,hour:r,x:i,y:a,below:o}=this._selected,s=e[n];if(!s)return b;let c=j(this.hass),l=e=>A(e*100),u=e=>`${P(e,this.hass)}\u00A0${c}`,d=[],f=(e,t,n)=>{t!=null&&d.push([e,n(t)])},p=(e,t)=>f(e,t||null,l);return f(D(`analytics.temperature`,t),s.temp[r],u),p(D(`analytics.comfort_below`,t),s.below[r]),p(D(`analytics.comfort_above`,t),s.above[r]),p(D(`analytics.heating_period`,t),s.heat[r]),p(D(`analytics.cooling_period`,t),s.cool[r]),p(D(`analytics.window_open_period`,t),s.window[r]),f(D(`analytics.humidity`,t),s.humidity[r],e=>A(e)),f(D(`analytics.outdoor`,t),s.outdoor[r],u),v`
      <div
        class="popup floating-surface ${o?`below`:``} ${this._tapped?`tapped`:``}"
        role=${this._tapped?`group`:`tooltip`}
        @pointerdown=${()=>{this._popupPressed=!0}}
        style="left: ${i}px; top: ${a}px; width: ${Ec}px"
      >
        <div class="popup-title">${this._when(e)}</div>
        ${d.length>0?d.map(([e,t])=>v`
                  <div class="popup-line"><span>${e}</span><span>${t}</span></div>
                `):v`<div class="popup-line">${D(`analytics.rhythm_no_values`,t)}</div>`}
        ${this._tapped?v`<button class="popup-action" @click=${()=>this._selectDay(s.date)}>
                ${D(`analytics.rhythm_show_day`,t)}
              </button>`:b}
      </div>
    `}_selectDay(e){this._popupPressed=!1,this._selected=null,this.dispatchEvent(new CustomEvent(`day-selected`,{detail:e}))}_onCellClick(e,t){e.pointerType===`mouse`&&this._selectDay(t)}_formatDay(e,t){return os(e,t)}_formatHour(e){return new Intl.DateTimeFormat(O,{hour:`numeric`}).format(new Date(2026,0,1,e))}_onView(e){e.stopPropagation(),this._view=e.detail.value}_onPointer(e){e.type===`pointerdown`&&(this._tapped=e.pointerType!==`mouse`,this._popupPressed=!1);let t=e.target.closest(`[data-row]`);if(!t)return;let n=Number(t.dataset.row),r=Number(t.dataset.hour);(this._selected?.row!==n||this._selected.hour!==r)&&this._select(n,r)}_select(e,t){let n=this.renderRoot.querySelector(`[data-row="${e}"][data-hour="${t}"]`),r=this.renderRoot.querySelector(`.grid-wrap`);if(!n||!r)return;let i=n.getBoundingClientRect(),a=r.getBoundingClientRect();this._selected={row:e,hour:t,x:Math.min(Math.max(i.left+i.width/2-a.left,99),a.width-99),y:(i.top<Dc?i.bottom:i.top)-a.top,below:i.top<Dc}}_onPointerLeave(e){e.pointerType===`mouse`&&(this._selected=null)}_onKey(e,t){let n={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};if(e.key===`Escape`&&(this._selected=null),e.key===`Enter`&&this._selected){let e=this.rhythm?.days[this._selected.row];e&&this._selectDay(e.date);return}let r=n[e.key];if(!r)return;e.preventDefault();let{row:i,hour:a}=this._selected??{row:0,hour:0};this._select(Math.min(Math.max(i+r[0],0),t-1),Math.min(Math.max(a+r[1],0),23))}static{this.styles=[F,Dn,kn,l`
      :host {
        display: block;
        margin-bottom: var(--rs-space-4);
        --rs-cold: var(--rs-cool);
        --rs-warm: var(--rs-heat);
        --rs-idle: color-mix(in srgb, var(--primary-text-color) 7%, var(--card-background-color));
        --rs-on-target: color-mix(in srgb, var(--rs-ok) 35%, var(--rs-idle));
      }

      .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--rs-space-2);
        padding: 0 var(--rs-space-4);
      }

      .period {
        font-size: 13px;
        color: var(--secondary-text-color);
      }

      rs-segmented {
        flex: none;
      }

      .grid-wrap {
        position: relative;
        padding-top: var(--rs-space-2);
      }

      .grid {
        display: grid;
        grid-template-columns: max-content repeat(24, minmax(0, 1fr)) 40px;
        gap: 2px;
        align-items: center;
        padding: 0 16px;
        font-size: 11px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
        touch-action: pan-y;
        outline: none;
      }

      .grid:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
        border-radius: 4px;
      }

      .hour-label {
        white-space: nowrap;
      }

      .day-label {
        height: 100%;
        padding: 0 6px;
        border: none;
        border-radius: 4px;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        white-space: nowrap;
        cursor: pointer;
        touch-action: manipulation;
      }

      .day-label:hover {
        color: var(--primary-color);
      }

      .day-label:focus-visible {
        outline: 2px solid var(--primary-color);
      }

      .day-label.in-range {
        color: var(--primary-color);
        font-weight: 500;
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
        box-shadow: inset 2px 0 var(--primary-color);
      }

      .day-total {
        text-align: right;
        white-space: nowrap;
      }

      .cell {
        position: relative;
        height: 18px;
        border-radius: 3px;
        cursor: pointer;
      }

      .cell.selected {
        box-shadow: 0 0 0 1.5px var(--primary-text-color);
      }

      .cell.window::after {
        content: "";
        position: absolute;
        left: 50%;
        top: 50%;
        width: 4px;
        height: 4px;
        margin: -2px 0 0 -2px;
        border-radius: 50%;
        background: var(--primary-text-color);
      }

      .foot {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 10px 16px 14px;
        font-size: 12px;
        color: var(--secondary-text-color);
      }

      .legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 14px;
      }

      .legend span {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }

      .key {
        width: 10px;
        height: 10px;
        border-radius: 3px;
      }

      .key.warm {
        background: var(--rs-warm);
      }

      .key.cold {
        background: var(--rs-cold);
      }

      .key.window-key {
        width: 4px;
        height: 4px;
        margin: 0 3px;
        border-radius: 50%;
        background: var(--primary-text-color);
      }

      .key.ok {
        background: var(--rs-on-target);
      }

      .popup {
        position: absolute;
        z-index: 5;
        padding: 8px 12px;
        font-size: 12px;
        line-height: 1.5;
        font-variant-numeric: tabular-nums;
        transform: translate(-50%, calc(-100% - 6px));
        pointer-events: none;
      }

      .popup.below {
        transform: translate(-50%, 6px);
      }

      .popup.tapped {
        pointer-events: auto;
      }

      .popup-action {
        width: 100%;
        min-height: 44px;
        margin-top: 6px;
        border: none;
        border-radius: 6px;
        background: color-mix(in srgb, var(--primary-color) 14%, transparent);
        color: var(--primary-color);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        touch-action: manipulation;
      }

      .popup-action:focus-visible {
        outline: 2px solid var(--primary-color);
      }

      .popup-title {
        margin-bottom: 2px;
        font-weight: 500;
      }

      .popup-line {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        color: var(--secondary-text-color);
      }

      .popup-line span:last-child {
        color: var(--primary-text-color);
        white-space: nowrap;
      }

      @media (max-width: 600px) {
        .grid {
          grid-template-columns: max-content repeat(24, minmax(0, 1fr)) 34px;
          gap: 1px;
        }
      }
    `]}};I([w({attribute:!1})],kc.prototype,`hass`,void 0),I([w({attribute:!1})],kc.prototype,`rhythm`,void 0),I([w({type:Number})],kc.prototype,`rangeStart`,void 0),I([w({type:Number})],kc.prototype,`rangeEnd`,void 0),I([w({type:String})],kc.prototype,`language`,void 0),I([w({type:Boolean})],kc.prototype,`canHeat`,void 0),I([w({type:Boolean})],kc.prototype,`canCool`,void 0),I([w({type:Boolean})],kc.prototype,`hasWindowSensor`,void 0),I([w({type:String})],kc.prototype,`bandSides`,void 0),I([T()],kc.prototype,`_view`,void 0),I([T()],kc.prototype,`_tapped`,void 0),I([T()],kc.prototype,`_selected`,void 0),kc=I([C(`rs-analytics-rhythm`)],kc),S(),E(),L();var Ac=10,jc=10,Mc=`—`,Nc=.1,Pc={done:`analytics.stage_state_done`,current:`analytics.stage_state_current`,todo:`analytics.stage_state_todo`,off:`analytics.stage_state_off`},Fc={both:[`analytics.stage_data_sub`,`analytics.stage_data_wait`],heat:[`analytics.stage_data_sub_heat`,`analytics.stage_data_wait_heat`],cool:[`analytics.stage_data_sub_cool`,`analytics.stage_data_wait_cool`]},Ic=class extends x{constructor(...e){super(...e),this.data=null,this.language=`en`,this.controlMode=`rhc`,this.managed=!1,this.boostHours=null,this.canHeat=!0,this.canCool=!1}render(){let e=this.language,t=this.data?.model,n=!!t?.model,r=n?t?.confidence??0:0,i=n?t?.n_observations??t?.n_samples??0:0;return v`
      <rs-list-card .heading=${D(`analytics.model_status`,e)}>
        ${this._controlChip()}
        <div class="wrap">
          <div class="top">
            <div class="status">
              <div class="confidence">
                <span class="confidence-value">${A(Math.round(r*100))}</span>
                <span class="confidence-label"
                  >${D(`analytics.confidence`,e)}
                  <rs-info-icon
                    .text=${D(`analytics.info.confidence`,e,{threshold:this._delta(wt)})}
                  ></rs-info-icon
                ></span>
              </div>
              <div class="points">
                ${k(i)} ${D(`analytics.data_points`,e)}
                <rs-info-icon .text=${D(`analytics.info.data_points`,e)}></rs-info-icon>
              </div>
              ${n&&t?.last_update_at?v`<div class="updated">
                      ${D(`analytics.last_learned`,e,{time:Pt(t.last_update_at)})}
                    </div>`:b}
              ${this.boostHours==null?b:v`<div class="boost">
                      <ha-icon icon="mdi:school-outline" aria-hidden="true"></ha-icon>
                      ${D(`learning.boost_active`,e,{time:jt(this.boostHours*60,e)})}
                      <rs-info-icon .text=${D(`learning.boost_info`,e)}></rs-info-icon>
                    </div>`}
            </div>
            ${this._rhcRunning()?this._renderNow():this._renderStages()}
          </div>
          <div class="tiles">${this._tiles().map(e=>this._renderTile(e))}</div>
        </div>
      </rs-list-card>
    `}_controlChip(){let e=this.language;if(this.managed)return b;if(this.controlMode===`bangbang`)return v`<rs-hint-chip
        slot="header-extras"
        icon="mdi:power"
        .text=${D(`settings.control_mode_simple`,e)}
      ></rs-hint-chip>`;let t=this.data?.model?.rhc_active??!1;return v`<rs-hint-chip
      slot="header-extras"
      .variant=${t?`ok`:`default`}
      .icon=${t?`mdi:brain`:`mdi:school-outline`}
      .text=${D(t?`analytics.control_mode_rhc`:`analytics.control_mode_bangbang`,e)}
    ></rs-hint-chip>`}_stages(){let e=this.data?.model,t=!!e?.model&&!!e.rhc_active,n=e?.n_heating??0,r=e?.n_cooling??0,i=(e?.n_samples??0)-n-r,a=this.canHeat&&this.canCool,o=this.canCool&&!this.canHeat,s=a?Math.max(n,r):o?r:n,c=!!e?.model&&i>=60,l=t||c&&s>=20,u=Fc[a?`both`:o?`cool`:`heat`][!l&&c?1:0],d=e?.prediction_std_idle!=null&&e.prediction_std_idle<.5&&(n<20||e.prediction_std_heating==null||e.prediction_std_heating<.5),f=t||l&&d,p;return p=this.managed?{title:`analytics.stage_control`,sub:`analytics.stage_control_managed`,icon:`mdi:brain`,state:`off`}:this.controlMode===`bangbang`?{title:`analytics.stage_control`,sub:`analytics.stage_control_simple`,icon:`mdi:power`,state:`off`}:{title:`analytics.stage_control`,sub:`analytics.stage_control_sub`,icon:`mdi:brain`,state:f?`current`:`todo`,reached:t},[{title:`analytics.stage_data`,sub:u,icon:`mdi:database-outline`,state:l?`done`:`current`},{title:`analytics.stage_learn`,sub:this.canCool?this.canHeat?`analytics.stage_learn_sub`:`analytics.stage_learn_sub_cool`:`analytics.stage_learn_sub_heat`,icon:`mdi:school-outline`,state:f?`done`:l?`current`:`todo`},p]}_rhcRunning(){let e=this.data?.model;return!this.managed&&this.controlMode!==`bangbang`&&!!e?.model&&!!e.rhc_active}_latest(){let e=this.data?.detail??[];for(let t=e.length-1;t>=0;t--){let n=e[t];if(n.room_temp!=null&&n.outdoor_temp!=null)return{room:n.room_temp,outdoor:n.outdoor_temp}}return null}_nowFacts(){let e=this.data?.model,t=e?.model,n=this._latest();if(!e||!t||!n)return[];let r=this.language,i=j(this.hass),a=rn(1,this.hass),o=t.U*(n.room-n.outdoor),s=e.solar_learned?e.solar_gain_now??0:0,c=e=>e>.05?D(`analytics.now_minutes`,r,{time:jt(60*a/e,r)}):D(`analytics.now_not_enough`,r),l=[];if(this.canHeat&&(e.n_heating??0)>=jc&&l.push({icon:`mdi:fire`,label:D(`analytics.now_heat`,r,{delta:`1 ${i}`}),value:c(t.Q_heat-o+s)}),this.canCool&&(e.n_cooling??0)>=jc&&l.push({icon:`mdi:snowflake`,label:D(`analytics.now_cool`,r,{delta:`1 ${i}`}),value:c(t.Q_cool+o-s)}),t.U>0){let e=N(s-o,this.hass),t=e>=.05?`+`:e<=-.05?`−`:``;l.push({icon:`mdi:home-thermometer-outline`,label:D(this.canHeat?this.canCool?`analytics.now_drift`:`analytics.now_drift_heat`:`analytics.now_drift_cool`,r),value:`${t}${k(Math.abs(e),1)} ${i}/h`})}return l}_renderNow(){let e=this.language,t=this._latest(),n=this._nowFacts();return v`<div class="now">
      <div class="step current reached">
        <span class="dot" aria-hidden="true"><ha-icon icon="mdi:brain"></ha-icon></span>
        <div class="step-text">
          <span class="step-title"
            >${D(`analytics.now_title`,e)}
            ${n.length?v`<rs-info-icon .text=${D(`analytics.info.now`,e)}></rs-info-icon>`:b}</span
          >
          <small
            >${t&&n.length?D(`analytics.now_sub`,e,{room:`${P(t.room,this.hass,1,1)} ${j(this.hass)}`,outdoor:`${P(t.outdoor,this.hass,1,1)} ${j(this.hass)}`}):D(`analytics.stage_control_sub`,e)}</small
          >
        </div>
      </div>
      ${n.length?v`<dl class="facts">
              ${n.map(e=>v`<div class="fact">
                    <dt><ha-icon .icon=${e.icon} aria-hidden="true"></ha-icon>${e.label}</dt>
                    <dd>${e.value}</dd>
                  </div>`)}
            </dl>`:b}
    </div>`}_renderStages(){let e=this.language,t=this._stages();return v`<ol class="steps">
      ${t.map((t,n)=>v`<li
            class="step ${t.state} ${t.reached?`reached`:``}"
            aria-current=${t.state===`current`?`step`:`false`}
          >
            <span class="dot" aria-hidden="true">
              ${t.state===`done`?v`<ha-icon icon="mdi:check"></ha-icon>`:t.state===`current`?v`<ha-icon .icon=${t.icon}></ha-icon>`:t.state===`off`?v`<ha-icon icon="mdi:minus"></ha-icon>`:k(n+1)}
            </span>
            <div class="step-text">
              <span class="step-title">${D(t.title,e)}</span>
              <span class="sr-only">${D(Pc[t.state],e)}</span>
              <small>${D(t.sub,e)}</small>
            </div>
          </li>`)}
    </ol>`}_tiles(){let e=this.language,t=this.data?.model,n=t?.model,r=t?.n_heating??0,i=t?.n_cooling??0,a=new Set(t?.applicable_modes??[]),o=a.has(`heating`),s=a.has(`cooling`),c=r>=jc,l=i>=jc,u=(t?.n_samples??0)-r-i>=jc,d=j(this.hass),f=(e,t)=>k(N(e,this.hass),t),p=e=>`${f(e,1)} ${d}/h`,m=[{id:`time_constant`,icon:`mdi:timer-sand`,value:u&&n&&n.U>0?Mt(1/n.U,e):null},{id:`heat_loss`,icon:`mdi:home-thermometer-outline`,value:u&&n&&n.U>0?`${f(n.U*Ac,2)} ${d}/h`:null,detail:D(`analytics.heat_loss_sub`,e,{delta:`${k(N(Ac,this.hass))} ${d}`})}];o&&m.push({id:`heating_rate`,icon:`mdi:fire`,tone:`heat`,value:c&&n?p(n.Q_heat):null}),o&&c&&t?.afterglow_k!=null&&m.push({id:`afterglow`,icon:`mdi:radiator`,value:t.afterglow_learned?this._afterglowValue(t.afterglow_k):null,detail:t.afterglow_learned?D(`analytics.afterglow_sub`,e,{time:jt(t.afterglow_minutes??0,e)}):D(`analytics.afterglow_unmeasured`,e)}),s&&m.push({id:`cooling_rate`,icon:`mdi:snowflake`,tone:`cool`,value:l&&n?p(n.Q_cool):null}),n&&t?.solar_learned&&n.Q_solar>.1&&m.push({id:`solar_gain`,icon:`mdi:white-balance-sunny`,value:p(n.Q_solar),detail:t?.solar_gain_now!=null&&t.solar_gain_today_max!=null?D(`analytics.solar_gain_sub`,e,{now:p(t.solar_gain_now),today:p(t.solar_gain_today_max)}):void 0}),n&&t?.has_occupancy_sensors&&m.push({id:`occupancy_gain`,icon:`mdi:account-group-outline`,value:t.occupancy_learned?p(n.Q_occupancy):null}),n&&t?.has_ancillary_sources&&m.push({id:`aux_gain`,icon:`mdi:heat-wave`,value:t.aux_learned?p(n.Q_aux??0):null,detail:t.aux&&t.aux.active===`src`?D(`analytics.aux_src_active`,e):void 0});let h=t?.backtest;return h&&(m.push(this._deviationTile(`deviation_idle`,`mdi:bullseye-arrow`,h.idle)),(o||s)&&m.push(this._deviationTile(o?s?`deviation_active`:`deviation_heat`:`deviation_cool`,`mdi:bullseye`,h.active))),m}_deviationTile(e,t,n){let r=this.language,i=j(this.hass),a=e=>k(N(e,this.hass),2),o;return n.mae==null?o=D(`analytics.deviation_collecting`,r):n.bias!=null&&Math.abs(n.bias)>=Math.max(Nc,n.mae/2)&&(o=D(n.bias<0?`analytics.deviation_warmer`:`analytics.deviation_cooler`,r,{delta:`${a(Math.abs(n.bias))} ${i}`})),{id:e,icon:t,value:n.mae==null?null:`±${a(n.mae)} ${i}`,detail:o,info:`analytics.info.deviation`}}_renderTile(e){let t=this.language;return v`<rs-stat-tile
      .icon=${e.icon}
      .tone=${e.tone??`default`}
      .label=${D(`analytics.${e.id}`,t)}
      .value=${e.value??Mc}
      ?pending=${e.value==null}
      .info=${D(e.info??`analytics.info.${e.id}`,t,{threshold:this._delta(wt)})}
    >
      ${e.detail?v`<span slot="info">${e.detail}</span>`:b}
    </rs-stat-tile>`}_delta(e){return`${k(N(e,this.hass),1)} ${j(this.hass)}`}_afterglowValue(e){let t=N(e,this.hass),n=j(this.hass);return t<.05?`< ${k(.1,1)} ${n}`:`+${k(t,1)} ${n}`}static{this.styles=[F,Dn,l`
      :host {
        display: block;
        margin-bottom: var(--rs-space-4);
      }

      .wrap {
        container-type: inline-size;
        padding: var(--rs-space-2) var(--rs-space-4) var(--rs-space-2);
      }

      .top {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--rs-space-5);
        margin-bottom: var(--rs-space-4);
      }

      @container (min-width: 760px) {
        .top {
          grid-template-columns: minmax(200px, 260px) minmax(0, 1fr);
          gap: var(--rs-space-6);
          align-items: start;
        }
      }

      .confidence {
        display: flex;
        align-items: baseline;
        gap: var(--rs-space-2);
        flex-wrap: wrap;
      }

      .confidence-value {
        font-size: 44px;
        font-weight: 300;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      .confidence-label,
      .points {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: var(--rs-font-md);
        color: var(--secondary-text-color);
      }

      .boost {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
        font-size: var(--rs-font-sm);
        color: var(--primary-text-color);
        --mdc-icon-size: 16px;
      }

      .boost ha-icon {
        color: var(--primary-color);
      }

      .points {
        margin-top: 6px;
        font-size: var(--rs-font-sm);
        font-variant-numeric: tabular-nums;
      }

      .updated {
        margin-top: 2px;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .steps {
        list-style: none;
        margin: 0;
        padding: 0;
      }

      .step {
        position: relative;
        display: flex;
        gap: var(--rs-space-3);
        align-items: flex-start;
        padding-bottom: 14px;
        font-size: 13px;
      }

      .step:last-child {
        padding-bottom: 0;
      }

      .step:not(:last-child)::before {
        content: "";
        position: absolute;
        left: 11px;
        top: 26px;
        bottom: 2px;
        width: 2px;
        background: var(--rs-border);
      }

      .step.done:not(:last-child)::before {
        background: color-mix(in srgb, var(--rs-ok) 50%, transparent);
      }

      .dot {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        flex: none;
        background: var(--rs-fill);
        color: var(--secondary-text-color);
        font-size: var(--rs-font-sm);
        font-variant-numeric: tabular-nums;
        --mdc-icon-size: 15px;
      }

      .step.done .dot {
        background: color-mix(in srgb, var(--rs-ok) 18%, transparent);
        color: var(--rs-ok);
      }

      .step.current .dot {
        background: var(--primary-color);
        color: var(--text-primary-color);
      }

      .step.current.reached .dot {
        background: var(--rs-ok);
      }

      .step-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        padding-top: 3px;
      }

      .step.todo .step-title,
      .step.off .step-title {
        color: var(--secondary-text-color);
      }

      .step small {
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }

      .now .step::before {
        display: none;
      }

      .now .step-title {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      .facts {
        margin: var(--rs-space-3) 0 0;
        padding: 0 0 0 36px;
        max-width: 420px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .fact {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--rs-space-3);
        font-size: 13px;
      }

      .fact dt {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        color: var(--secondary-text-color);
        --mdc-icon-size: 16px;
      }

      .fact dd {
        margin: 0;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .tiles {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      @container (min-width: 560px) {
        .tiles {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      @container (min-width: 900px) {
        .tiles {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }
    `]}};I([w({attribute:!1})],Ic.prototype,`hass`,void 0),I([w({attribute:!1})],Ic.prototype,`data`,void 0),I([w({type:String})],Ic.prototype,`language`,void 0),I([w({type:String})],Ic.prototype,`controlMode`,void 0),I([w({type:Boolean})],Ic.prototype,`managed`,void 0),I([w({attribute:!1})],Ic.prototype,`boostHours`,void 0),I([w({type:Boolean})],Ic.prototype,`canHeat`,void 0),I([w({type:Boolean})],Ic.prototype,`canCool`,void 0),Ic=I([C(`rs-analytics-model`)],Ic),S(),E(),L();function Lc(e){return{canHeat:e?.climate_mode!==`cool_only`,canCool:e?.climate_mode!==`heat_only`&&(e?.devices??[]).some(e=>e.type===`ac`),hasWindowSensor:(e?.window_sensors?.length??0)>0,followsPrice:!e?.is_outdoor&&((e?.price_shift??0)>0||!!e?.heat_source_price_aware)}}function Rc(e){return e===`heat_only`?`heat`:e===`cool_only`?`cool`:`both`}var zc=class extends x{constructor(...e){super(...e),this.rooms={},this.initialRoom=``,this.controlMode=`rhc`,this._selectedRoom=``,this._rangeStart=new Date(new Date().setHours(0,0,0,0)).getTime(),this._rangeEnd=Date.now(),this._data=null,this._chartAnchor=Date.now(),this._loading=!1,this._activeQuick=`24h`,this._dataRoom=``,this._pointsOf=null,this._pointsCache=[],this._fetchId=0,this._zoneApplied=!1}connectedCallback(){super.connectedCallback(),this._refreshInterval=setInterval(()=>this._silentRefresh(),6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0)}willUpdate(e){!this._zoneApplied&&this.hass&&this._activeQuick&&(this._zoneApplied=!0,this._applyQuickRange()),e.has(`initialRoom`)&&this.initialRoom&&(this._selectedRoom=this.initialRoom);let t=!1;if(e.has(`rooms`)&&!this._selectedRoom){let e=Object.keys(this.rooms);e.length>0&&(this._selectedRoom=e[0],t=!0,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:e[0]},bubbles:!0,composed:!0})))}(t||e.has(`_selectedRoom`)||e.has(`_rangeStart`)||e.has(`_rangeEnd`))&&this._selectedRoom&&this._fetchData()}render(){let e=this.hass.language,t=Lc(this.rooms[this._selectedRoom]);return v`
      <rs-analytics-toolbar
        .hass=${this.hass}
        .rooms=${this.rooms}
        .selectedRoom=${this._selectedRoom}
        .rangeStart=${this._rangeStart}
        .rangeEnd=${this._rangeEnd}
        .activeQuick=${this._activeQuick}
        .data=${this._data}
        .language=${e}
        @room-selected=${this._onRoomSelected}
        @range-changed=${this._onRangeChanged}
      ></rs-analytics-toolbar>
      ${this._selectedRoom?this._loading&&!this._data?v`<div class="loading">${D(`panel.loading`,e)}</div>`:v`
                ${this._renderSummary()}
                <rs-analytics-chart
                  .hass=${this.hass}
                  .data=${this._data}
                  .rangeStart=${this._rangeStart}
                  .rangeEnd=${this._rangeEnd}
                  .chartAnchor=${this._chartAnchor}
                  .language=${e}
                  .isOutdoor=${this.rooms[this._selectedRoom]?.is_outdoor??!1}
                  .targetBand=${Rc(this.rooms[this._selectedRoom]?.climate_mode)}
                  .showPrice=${t.followsPrice}
                ></rs-analytics-chart>
                ${this.rooms[this._selectedRoom]?.is_outdoor?b:v`<rs-analytics-rhythm
                        .hass=${this.hass}
                        .rhythm=${this._data?.rhythm??null}
                        .rangeStart=${this._rangeStart}
                        .rangeEnd=${this._rangeEnd}
                        .language=${e}
                        .canHeat=${t.canHeat}
                        .canCool=${t.canCool}
                        .hasWindowSensor=${t.hasWindowSensor}
                        .bandSides=${Rc(this.rooms[this._selectedRoom]?.climate_mode)}
                        @day-selected=${this._onDaySelected}
                      ></rs-analytics-rhythm>`}
                ${this.rooms[this._selectedRoom]?.is_outdoor?b:v` <rs-analytics-model
                        .hass=${this.hass}
                        .data=${this._data}
                        .language=${e}
                        .controlMode=${this.controlMode}
                        .managed=${!this.rooms[this._selectedRoom]?.temperature_sensor}
                        .canHeat=${t.canHeat}
                        .canCool=${t.canCool}
                        .boostHours=${En(this.rooms[this._selectedRoom]?.live?.boost_applied_at,this.rooms[this._selectedRoom]?.live?.n_observations)}
                      ></rs-analytics-model>`}
              `:v`
              <div class="no-data">
                <ha-icon
                  icon="mdi:chart-line"
                  style="--mdc-icon-size: 48px; opacity: 0.4"
                ></ha-icon>
                <p>${D(`analytics.select_room`,e)}</p>
              </div>
            `}
    `}_renderSummary(){let e=this.rooms[this._selectedRoom];if(!e||e.is_outdoor)return b;let t=Lc(e);return v`<rs-analytics-summary
      .hass=${this.hass}
      .stats=${this._data?.stats??null}
      .points=${this._points()}
      .rangeStart=${this._rangeStart}
      .rangeEnd=${this._rangeEnd}
      .bandSides=${Rc(e.climate_mode)}
      .canHeat=${t.canHeat}
      .canCool=${t.canCool}
      .hasWindowSensor=${t.hasWindowSensor}
      .showPrice=${t.followsPrice}
      .language=${this.hass.language}
    ></rs-analytics-summary>`}_points(){let e=this._data;return e?(this._pointsOf!==e&&(this._pointsOf=e,this._pointsCache=[...e.history,...e.detail]),this._pointsCache):[]}_onRoomSelected(e){let t=e.detail.areaId;t&&t!==this._selectedRoom&&(this._selectedRoom=t,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0})))}_onRangeChanged(e){let{activeQuick:t,rangeStart:n,rangeEnd:r,chartAnchor:i}=e.detail;this._activeQuick=t,this._rangeStart=n,this._rangeEnd=r,this._chartAnchor=i}_applyQuickRange(){let e=this._activeQuick?ss[this._activeQuick]:void 0;if(!e)return;let{start:t,end:n}=ts(e,Xo(this.hass));this._rangeStart=t,this._rangeEnd=n}async _onDaySelected(e){let t=Date.now(),n=Xo(this.hass),r=es(e.detail,n),i=e.detail===$o(t,n);this._activeQuick=i?`24h`:null,this._rangeStart=r;let a=es($o(r+1296e5,n),n)-1e3;this._rangeEnd=i?t:a,this._chartAnchor=this._rangeEnd,await this.updateComplete;let o=!matchMedia(`(prefers-reduced-motion: reduce)`).matches;this.renderRoot.querySelector(`rs-analytics-chart`)?.scrollIntoView({block:`nearest`,behavior:o?`smooth`:`auto`})}_buildWsParams(){return{type:`thermalaccountant/analytics/get`,area_id:this._selectedRoom,start_ts:this._rangeStart/1e3,end_ts:this._rangeEnd/1e3}}async _fetchData(){if(!this._selectedRoom)return;let e=++this._fetchId;this._loading=!0,this._dataRoom!==this._selectedRoom&&(this._data=null),this._dataRoom=this._selectedRoom,this._chartAnchor=this._rangeEnd;try{let t=await this.hass.callWS(this._buildWsParams());e===this._fetchId&&(this._data=t)}catch(t){console.debug(`[ThermalAccountant] fetchData:`,t),e===this._fetchId&&(this._data=null)}finally{e===this._fetchId&&(this._loading=!1)}}async _silentRefresh(){if(!this._selectedRoom||this._loading)return;if(this._activeQuick){this._applyQuickRange();return}let e=this._fetchId,t=this._selectedRoom;try{let n=await this.hass.callWS(this._buildWsParams());if(e!==this._fetchId||t!==this._selectedRoom)return;this._data=n,this._chartAnchor=Date.now()}catch(e){console.debug(`[ThermalAccountant] silentRefresh:`,e)}}static{this.styles=l`
    :host {
      display: block;
      min-width: 0;
    }

    rs-analytics-chart {
      scroll-margin-top: 120px;
    }

    .no-data {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 16px;
      text-align: center;
      color: var(--secondary-text-color);
    }

    .no-data p {
      font-size: 15px;
      max-width: 400px;
      line-height: 1.5;
      margin-top: 16px;
    }

    .loading {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 80px 16px;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
  `}};I([w({attribute:!1})],zc.prototype,`hass`,void 0),I([w({type:Object})],zc.prototype,`rooms`,void 0),I([w()],zc.prototype,`initialRoom`,void 0),I([w()],zc.prototype,`controlMode`,void 0),I([T()],zc.prototype,`_selectedRoom`,void 0),I([T()],zc.prototype,`_rangeStart`,void 0),I([T()],zc.prototype,`_rangeEnd`,void 0),I([T()],zc.prototype,`_data`,void 0),I([T()],zc.prototype,`_chartAnchor`,void 0),I([T()],zc.prototype,`_loading`,void 0),I([T()],zc.prototype,`_activeQuick`,void 0),zc=I([C(`rs-analytics`)],zc),S(),E(),L();var Bc=[{id:`mode`,icon:`mdi:power`,label:`activity.kind.mode`},{id:`target`,icon:`mdi:home-thermometer-outline`,label:`activity.kind.target`},{id:`setpoint`,icon:`mdi:thermostat`,label:`activity.kind.setpoint`},{id:`reason`,icon:`mdi:information-outline`,label:`activity.kind.reason`},{id:`window`,icon:`mdi:window-open-variant`,label:`activity.kind.window`},{id:`rhc`,icon:`mdi:brain`,label:`activity.kind.rhc`},{id:`compressor`,icon:`mdi:heat-pump-outline`,label:`activity.kind.compressor`},{id:`coil_dry`,icon:`mdi:air-filter`,label:`activity.kind.coil_dry`},{id:`price`,icon:`mdi:cash-clock`,label:`activity.kind.price`},{id:`presence`,icon:`mdi:home-account`,label:`activity.kind.presence`},{id:`override`,icon:`mdi:hand-back-right`,label:`activity.kind.override`},{id:`mold`,icon:`mdi:water-alert`,label:`activity.kind.mold`}],Vc=new Map(Bc.map(e=>[e.id,e])),Hc=class extends x{constructor(...e){super(...e),this.rooms={},this.enabled=!1,this.initialRoom=``,this._selectedRoom=``,this._kind=``,this._events=null,this._loading=!1,this._fetchId=0}connectedCallback(){super.connectedCallback(),this._refreshInterval=setInterval(()=>void this._fetch(),6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0)}willUpdate(e){e.has(`initialRoom`)&&(this._selectedRoom=this.initialRoom),(e.has(`hass`)||e.has(`_selectedRoom`)||e.has(`_kind`)||e.has(`enabled`))&&(this.enabled?(e.has(`enabled`)&&(this._events=null),this.hass&&this._fetch()):(this._events=null,this._loading=!1))}render(){let e=this.hass.language;return this.enabled?v`
      <div class="filters">
        <rs-chip-group
          scrollable
          .label=${D(`activity.rooms_label`,e)}
          .chips=${this._roomChips()}
          @chip-clicked=${this._onRoomChip}
        ></rs-chip-group>
        <rs-chip-group
          scrollable
          .label=${D(`activity.kinds_label`,e)}
          .chips=${this._kindChips(e)}
          @chip-clicked=${e=>this._kind=e.detail}
        ></rs-chip-group>
      </div>
      ${this._renderList(e)}
    `:v`
        <div class="state">
          <ha-icon icon="mdi:history" aria-hidden="true"></ha-icon>
          <p>${D(`activity.disabled`,e)}</p>
        </div>
      `}_renderList(e){return this._loading&&!this._events?v`<div class="state"><p>${D(`panel.loading`,e)}</p></div>`:!this._events||this._events.length===0?v`
        <div class="state">
          <ha-icon icon="mdi:clipboard-text-clock-outline" aria-hidden="true"></ha-icon>
          <p>${D(`activity.empty`,e)}</p>
        </div>
      `:v` <ha-card> ${this._events.map(t=>this._renderEvent(t,e))} </ha-card> `}_renderEvent(e,t){let n=Vc.get(e.kind),r=[];if(this._selectedRoom||r.push(this._roomName(e.area_id)),e.kind===`target`){let n=String(e.data?.reason??``);n===`schedule`?r.push(D(`activity.reason.schedule`,t)):n in Fs&&r.push(D(Fs[n],t))}if(e.kind===`override`&&typeof e.data?.until==`number`){let n=Nt(e.data.until,t);n&&r.push(n)}return this._kind===``&&r.unshift(n?D(n.label,t):e.kind),v`
      <rs-list-row
        plain-icon
        .icon=${n?.icon??`mdi:information-outline`}
        .heading=${e.message}
        .secondary=${r.join(` · `)}
        .value=${Pt(e.ts)}
      ></rs-list-row>
    `}_roomName(e){return this.rooms[e]?.display_name||this.hass?.areas?.[e]?.name||e}_roomChips(){return[{id:``,label:D(`activity.all_rooms`,this.hass.language),active:this._selectedRoom===``},...Object.entries(this.rooms).map(([e,t])=>({id:e,label:t.display_name||this.hass?.areas?.[e]?.name||e,icon:this.hass?.areas?.[e]?.icon||`mdi:texture-box`,active:e===this._selectedRoom}))]}_kindChips(e){return[{id:``,label:D(`activity.all_kinds`,e),active:this._kind===``},...Bc.map(t=>({id:t.id,label:D(t.label,e),icon:t.icon,active:t.id===this._kind}))]}_onRoomChip(e){let t=e.detail;t!==this._selectedRoom&&(this._selectedRoom=t,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0})))}async _fetch(){if(!this.hass||!this.enabled)return;let e=++this._fetchId;this._events||(this._loading=!0);try{let t={type:`thermalaccountant/activity/get`};this._selectedRoom&&(t.area_id=this._selectedRoom),this._kind&&(t.kind=this._kind);let n=await this.hass.callWS(t);if(e!==this._fetchId)return;this._events=n.enabled?n.events:[]}catch(t){console.debug(`[ThermalAccountant] activity fetch:`,t),e===this._fetchId&&!this._events&&(this._events=[])}finally{e===this._fetchId&&(this._loading=!1)}}static{this.styles=[F,l`
      :host {
        display: block;
        min-width: 0;
      }

      .filters {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-3);
        margin-bottom: var(--rs-space-4);
      }

      ha-card {
        overflow: hidden;
        padding: var(--rs-space-1) 0;
      }

      .state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 64px 16px;
        text-align: center;
        color: var(--secondary-text-color);
      }

      .state ha-icon {
        --mdc-icon-size: 48px;
        opacity: 0.4;
      }

      .state p {
        font-size: 15px;
        max-width: 420px;
        line-height: 1.5;
        margin-top: 16px;
      }
    `]}};I([w({attribute:!1})],Hc.prototype,`hass`,void 0),I([w({type:Object})],Hc.prototype,`rooms`,void 0),I([w({type:Boolean})],Hc.prototype,`enabled`,void 0),I([w()],Hc.prototype,`initialRoom`,void 0),I([T()],Hc.prototype,`_selectedRoom`,void 0),I([T()],Hc.prototype,`_kind`,void 0),I([T()],Hc.prototype,`_events`,void 0),I([T()],Hc.prototype,`_loading`,void 0),Hc=I([C(`rs-activity`)],Hc);var Uc={dark:{canvas:`#0f172a`,gridMinor:`#42566e`,gridMajor:`#7b93ad`,inkDark:`#0b1118`,inkLight:`#f8fafc`,accent:`#38bdf8`,error:`#ff5c75`,edgeOpening:`#f8fafc`,edgeExternal:`#e4e4e7`,edgeWindow:`#a1a1aa`,edgeDoor:`#d4d4d8`,heat:`#ff9a5c`,cool:`#5cc8ff`,placement:`#64b5f6`,link:`#ff9a5c`},light:{canvas:`#f8fafc`,gridMinor:`#94a3b8`,gridMajor:`#475569`,inkDark:`#0b1118`,inkLight:`#f8fafc`,accent:`#0369a1`,error:`#dc2626`,edgeOpening:`#0f172a`,edgeExternal:`#1e293b`,edgeWindow:`#475569`,edgeDoor:`#334155`,heat:`#c2410c`,cool:`#0369a1`,placement:`#2563eb`,link:`#c2410c`}},Wc={dark:[`#4c8dff`,`#ff8a4c`,`#4cd0ff`,`#b44cff`,`#ff4c6d`,`#3fce97`,`#ffd24c`,`#4cffb0`],light:[`#2563eb`,`#ea580c`,`#0891b2`,`#7c3aed`,`#dc2626`,`#059669`,`#b45309`,`#0d9488`]};function Gc(e){let t=e.trim(),n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(n){let e=n[1];return e.length===3?[parseInt(e[0]+e[0],16),parseInt(e[1]+e[1],16),parseInt(e[2]+e[2],16)]:[parseInt(e.slice(0,2),16),parseInt(e.slice(2,4),16),parseInt(e.slice(4,6),16)]}let r=/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(t);return r?[Number(r[1]),Number(r[2]),Number(r[3])]:null}function Kc(e){let[t,n,r]=e.map(e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4});return .2126*t+.7152*n+.0722*r}function qc(e,t){let n=Gc(e),r=Gc(t);if(!n||!r)return 1;let i=Kc(n),a=Kc(r),[o,s]=i>a?[i,a]:[a,i];return(o+.05)/(s+.05)}function Jc(e){let{inkDark:t,inkLight:n}=Uc.dark,r=qc(e,t);return qc(e,n)>=r?{ink:n,halo:t}:{ink:t,halo:n}}var Yc={"1ft":.3048,"0.5m":.5},Xc={opening:35,door:45};function Zc(e,t){let n=Xc[e];return n===void 0?0:n*t}var Qc=.12;function $c(e,t,n){let r=t-n;return e*r*Math.sqrt(Math.abs(r)/5)}function el(e){let t=Math.abs(e);return t>=1e3?`${k(t/1e3,1,1)} kW`:`${k(t,0,+(t<10))} W`}function tl(e,t,n,r){let i=e.width_m??t,a=e.depth_m??t,o=e.kind===`opening`?e.height_m??Math.min(n,r):e.height_m??Math.min(2.03,n,r);return{width_m:i,height_m:o,depth_m:a,flow_area_m2:i*o,plan_area_m2:i*a}}function nl(e,t,n){let r=e.width_m??t,i=e.kind===`opening`?e.height_m??n:e.kind===`door`?e.height_m??Math.min(2.03,n):e.height_m??Math.min(1.2,n);return{width_m:r,height_m:i,flow_area_m2:r*i}}function rl(e){return JSON.parse(JSON.stringify(e))}function il(e,t){let n=``;do n=`${e}_${Math.random().toString(36).slice(2,10)}`;while(t.has(n));return n}var al=(e,t)=>`${e},${t}`;function ol(e){return e.x1>e.x2||e.x1===e.x2&&e.y1>e.y2?{x1:e.x2,y1:e.y2,x2:e.x1,y2:e.y1}:e}function sl(e){let t=ol(e);return`${t.x1},${t.y1},${t.x2},${t.y2}`}function cl(e,t){let n=ol(e),r=ol(t),i=e=>e.y1===e.y2,a=(e,t,n)=>{let r=[];for(let i=t;i<=n;i++)r.push(ol({x1:i,y1:e,x2:i+1,y2:e}));return r},o=(e,t,n)=>{let r=[];for(let i=t;i<=n;i++)r.push(ol({x1:e,y1:i,x2:e,y2:i+1}));return r},s=i(n),c=i(r);if(s&&c)return n.y1===r.y1?a(n.y1,Math.min(n.x1,r.x1),Math.max(n.x1,r.x1)):null;if(!s&&!c)return n.x1===r.x1?o(n.x1,Math.min(n.y1,r.y1),Math.max(n.y1,r.y1)):null;let l=s?n:r,u=s?r:n,d=Math.min(u.x1,l.x1),f=Math.max(u.x1,l.x1+1)-1,p=Math.min(l.y1,u.y1),m=Math.max(l.y1,u.y1+1)-1;return[...a(l.y1,d,f),...o(u.x1,p,m)]}function ll(e){let t=ol(e);return t.y1===t.y2?[[t.x1,t.y1-1],[t.x1,t.y1]]:[[t.x1-1,t.y1],[t.x1,t.y1]]}function ul(e){let t=new Map;for(let n of e.areas)for(let[e,r]of n.cells)t.set(al(e,r),n.area_id);return t}function dl(e,t,n){return e.areas.find(e=>e.cells.some(([e,r])=>e===t&&r===n))}function fl(e,t){let n=ul(e),[[r,i],[a,o]]=ll(t),s=t=>e.areas.find(e=>e.area_id===t)??null;return[s(n.get(al(r,i))),s(n.get(al(a,o)))]}function pl(e,t){if(Math.abs(t.x1-t.x2)+Math.abs(t.y1-t.y2)!==1)return!1;let[n,r]=fl(e,t);return!(n===null&&r===null||n!==null&&r!==null&&n.area_id===r.area_id)}function ml(e,t){return[ol({x1:e,y1:t,x2:e+1,y2:t}),ol({x1:e+1,y1:t,x2:e+1,y2:t+1}),ol({x1:e,y1:t+1,x2:e+1,y2:t+1}),ol({x1:e,y1:t,x2:e,y2:t+1})]}function hl(e,t){let n=Math.floor(e),r=Math.floor(t),i={left:e-n,right:n+1-e,top:t-r,bottom:r+1-t};return i.top<=i.bottom&&i.top<=i.left&&i.top<=i.right?{x1:n,y1:r,x2:n+1,y2:r}:i.bottom<=i.left&&i.bottom<=i.right?{x1:n,y1:r+1,x2:n+1,y2:r+1}:i.left<=i.right?{x1:n,y1:r,x2:n,y2:r+1}:{x1:n+1,y1:r,x2:n+1,y2:r+1}}function gl(e,t,n){return Object.values(e??{}).filter(e=>!n.has(e.area_id)&&(!t||e.floor_id===t)).sort((e,t)=>e.name.localeCompare(t.name))}function _l(e){let t=-1/0,n=-1/0,r=1/0,i=1/0,a=!1;for(let o of e?.areas??[])for(let[e,s]of o.cells)a=!0,r=Math.min(r,e),i=Math.min(i,s),t=Math.max(t,e),n=Math.max(n,s);return a?{x:r,y:i,w:t-r+1,h:n-i+1}:{x:-1,y:-1,w:12,h:9}}function vl(e,t){let n=e.floors.find(e=>e.id===t);if(!n)return e;n.areas=n.areas.filter(e=>e.cells.length>0);let r=ul(n);return n.placements=n.placements.filter(e=>r.get(al(e.x,e.y))===e.area_id),n.edges=n.edges.filter(e=>pl(n,e)),e.links=e.links.filter(t=>{let n=t=>{let n=e.floors.find(e=>e.id===t.floor_id);return n!==void 0&&ul(n).get(al(t.x,t.y))===t.area_id};return n(t.from)&&n(t.to)}),e}function yl(e,t,n,r,i){let a=rl(e),o=a.floors.find(e=>e.id===t),s=o?.areas.find(e=>e.area_id===n);return!o||!s||ul(o).has(al(r,i))?e:(s.cells=[...s.cells,[r,i]].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),a)}var bl=1e5;function xl(e,t,n,r,i){let a=e.floors.find(e=>e.id===t);if(!a||!a.areas.some(e=>e.area_id===n))return{ok:!1,reason:`occupied`};let o=ul(a);if(o.has(al(r,i)))return{ok:!1,reason:`occupied`};let s=1/0,c=1/0,l=-1/0,u=-1/0;for(let e of a.areas)for(let[t,n]of e.cells)s=Math.min(s,t),c=Math.min(c,n),l=Math.max(l,t),u=Math.max(u,n);if(!Number.isFinite(s)||r<s||r>l||i<c||i>u)return{ok:!1,reason:`open`};let d=new Set([al(r,i)]),f=[[r,i]],p=[];for(let e=0;e<f.length;e++){let[t,n]=f[e];if(t<s||t>l||n<c||n>u)return{ok:!1,reason:`open`};if(p.push([t,n]),p.length>bl)return{ok:!1,reason:`too_large`};for(let[e,r]of[[t+1,n],[t-1,n],[t,n+1],[t,n-1]]){let t=al(e,r);d.has(t)||o.has(t)||(d.add(t),f.push([e,r]))}}let m=rl(e),h=m.floors.find(e=>e.id===t).areas.find(e=>e.area_id===n);return h.cells=[...h.cells,...p].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),{ok:!0,map:m,count:p.length}}function Sl(e){let t={},n=!1;for(let r of e.floors){let e=1/0,i=1/0;for(let t of r.areas)for(let[n,r]of t.cells)e=Math.min(e,n),i=Math.min(i,r);let a=Number.isFinite(e)&&e<0?-e:0,o=Number.isFinite(i)&&i<0?-i:0;t[r.id]={dx:a,dy:o},(a||o)&&(n=!0)}if(!n)return{map:e,shifted:!1,offsets:t};let r=rl(e);for(let e of r.floors){let{dx:n,dy:r}=t[e.id];if(n||r){for(let t of e.areas)t.cells=t.cells.map(([e,t])=>[e+n,t+r]);for(let t of e.edges)t.x1+=n,t.y1+=r,t.x2+=n,t.y2+=r;for(let t of e.placements)t.x+=n,t.y+=r}}for(let e of r.links){let n=t[e.from.floor_id],r=t[e.to.floor_id];n&&(e.from.x+=n.dx,e.from.y+=n.dy),r&&(e.to.x+=r.dx,e.to.y+=r.dy)}return{map:r,shifted:!0,offsets:t}}function Cl(e,t,n,r){let i=rl(e),a=i.floors.find(e=>e.id===t);if(!a)return e;for(let e of a.areas)e.cells=e.cells.filter(([e,t])=>e!==n||t!==r);return vl(i,t)}function wl(e,t,n,r){let i=rl(e),a=i.floors.find(e=>e.id===t);if(!a||!pl(a,n))return{map:e,edgeId:null};let o=sl(n);if(a.edges.some(e=>sl(e)===o))return{map:e,edgeId:null};let s=il(`e`,new Set(i.floors.flatMap(e=>e.edges.map(e=>e.id)))),c=ol(n);return a.edges.push({id:s,...c,kind:r}),{map:i,edgeId:s}}function Tl(e,t,n){let r=ul(e),i=0,a=0;for(let[e,o]of t.cells)for(let s of ml(e,o)){let[[e,o],[c,l]]=ll(s),u=r.get(al(e,o))===t.area_id?r.get(al(c,l)):r.get(al(e,o));i+=n,u===void 0&&(a+=n)}let o=t.cells.length*n*n;return{floor_area_m2:o,volume_m3:o*t.height_m,perimeter_m:i,exterior_perimeter_m:a}}S(),E(),L();var Z=class extends x{constructor(...e){super(...e),this.rooms={},this.outdoorTemp=null,this.boundaryFlow={},this._map=null,this._derived=null,this._orphans=null,this._loading=!0,this._error=``,this._conflict=!1,this._dirty=!1,this._floorId=``,this._tool=`select`,this._overlay=!0,this._targetAreaId=``,this._sel=null,this._edgeKind=`opening`,this._linkKind=`opening`,this._linkFrom=null,this._edgeFrom=null,this._placementKind=`entity`,this._pendingEntity=``,this._pendingLabel=``,this._pendingIcon=``,this._pendingColor=`#ffd24c`,this._planTheme=null,this._newAreaName=``,this._newAreaHeightM=2.5,this._existingAreaId=``,this._view={x:-1,y:-1,w:14,h:10},this._hover=null,this._preview=null,this._previewTile=null,this._confirm=null,this._busy=!1,this._confirmAction=null,this._drag=null,this._lastGrid=null,this._recentPaint=null,this._downClient=null,this._fitPending=!1,this._loadStarted=!1}static{this.styles=[F,On,l`
      :host {
        display: block;
        min-width: 0;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 340px;
        gap: var(--rs-space-4);
        align-items: start;
      }
      @media (max-width: 980px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      .card {
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: var(--rs-surface);
        padding: var(--rs-space-4);
        min-width: 0;
      }
      .card + .card {
        margin-top: var(--rs-space-4);
      }
      .card-title {
        font-size: var(--rs-font-lg);
        font-weight: 500;
        margin: 0 0 var(--rs-space-3);
      }
      details.collapsible > summary {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        cursor: pointer;
        list-style: none;
        user-select: none;
        color: var(--primary-text-color);
      }
      details.collapsible > summary::-webkit-details-marker {
        display: none;
      }
      details.collapsible > summary::before {
        content: "";
        flex: none;
        width: 0;
        height: 0;
        border-style: solid;
        border-width: 0.35em 0 0.35em 0.55em;
        border-color: transparent transparent transparent currentColor;
        opacity: 0.7;
        transition: transform 0.15s ease;
      }
      details.collapsible[open] > summary {
        margin-bottom: var(--rs-space-3);
      }
      details.collapsible[open] > summary::before {
        transform: rotate(90deg);
      }
      details.collapsible > summary .card-title {
        margin: 0;
      }
      .note {
        color: var(--secondary-text-color);
        font-size: 13px;
        line-height: 1.5;
        margin: var(--rs-space-2) 0 0;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
      }
      .toolbar .grow {
        flex: 1;
      }
      .dirty {
        color: var(--rs-warn-text);
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-1);
      }
      .plan {
        width: 100%;
        height: min(62vh, 560px);
        display: block;
        border-radius: var(--rs-radius-sm);
        border: 1px solid var(--plan-grid-major);
        /* Self-contained drawing surface: it ignores HA theme variables and
           tells the browser it is already dark so forced dark mode leaves it alone. */
        color-scheme: dark;
        forced-color-adjust: none;
        background: var(--plan-canvas);
        touch-action: none;
        user-select: none;
      }
      .plan-bg {
        fill: var(--plan-canvas);
      }
      .plan-empty {
        width: 100%;
        height: min(62vh, 560px);
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--rs-space-3);
        border-radius: var(--rs-radius-sm);
        border: 1px solid var(--plan-grid-major);
        color-scheme: dark;
        forced-color-adjust: none;
        background-color: var(--plan-canvas);
        background-image:
          linear-gradient(var(--plan-grid-minor) 1px, transparent 1px),
          linear-gradient(90deg, var(--plan-grid-minor) 1px, transparent 1px);
        background-size: 24px 24px;
      }
      .plan-empty p {
        margin: 0;
        padding: 6px 12px;
        border-radius: 6px;
        background: var(--plan-canvas);
        color: var(--plan-ink-light);
        font-size: 14px;
      }
      .hint-bar {
        display: flex;
        justify-content: space-between;
        gap: var(--rs-space-3);
        margin-top: var(--rs-space-2);
        color: var(--secondary-text-color);
        font-size: 13px;
        min-height: 20px;
      }
      /* SVG lines use screen pixels with non-scaling-stroke: CSS px inside a
         viewBox is not a grid cell, and scaling a hairline makes it vanish. */
      .grid-line {
        stroke: var(--plan-grid-minor);
        stroke-width: 1px;
        vector-effect: non-scaling-stroke;
      }
      .grid-line.major {
        stroke: var(--plan-grid-major);
        stroke-width: 1.5px;
      }
      .area-outline {
        fill: none;
        pointer-events: none;
        vector-effect: non-scaling-stroke;
      }
      .area-outline.selected {
        stroke: var(--plan-accent);
      }
      .area-label {
        font-weight: 600;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .area-reading {
        font-weight: 500;
      }
      .place-label {
        font-weight: 700;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      .flow-line {
        stroke-dasharray: 0.28 0.22;
        animation-name: heatflow;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        pointer-events: none;
      }
      .flow-tick {
        stroke-dasharray: 0.14 0.1;
        animation-name: heatflowtick;
        animation-timing-function: linear;
        animation-iteration-count: infinite;
        pointer-events: none;
      }
      .flow-rev {
        animation-direction: reverse;
      }
      .flow-label {
        font-weight: 600;
        paint-order: stroke;
        stroke-linejoin: round;
        pointer-events: none;
      }
      @keyframes heatflow {
        to {
          stroke-dashoffset: -0.5;
        }
      }
      @keyframes heatflowtick {
        to {
          stroke-dashoffset: -0.24;
        }
      }
      .txt,
      select.txt {
        width: 100%;
        font: inherit;
        color: inherit;
        background: var(--rs-surface);
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        padding: var(--rs-space-2);
        box-sizing: border-box;
      }
      input[type="color"].txt {
        padding: 2px;
        height: 38px;
      }
      .field-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }
      .row-btn {
        display: flex;
        align-items: center;
        gap: var(--rs-space-2);
        width: 100%;
        text-align: left;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        background: none;
        color: inherit;
        font: inherit;
        padding: var(--rs-space-2) var(--rs-space-3);
        cursor: pointer;
        min-height: var(--rs-touch);
        box-sizing: border-box;
      }
      .row-btn[aria-pressed="true"] {
        border-color: var(--primary-color);
        background: var(--rs-fill-primary);
      }
      .row-btn .dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        flex: none;
        border: 1px solid var(--rs-border-strong);
      }
      .row-btn .nm {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .row-btn .meta {
        color: var(--secondary-text-color);
        font-size: 12px;
        flex: none;
      }
      .stack {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
        align-items: center;
        margin-top: var(--rs-space-3);
      }
      .warn-text {
        color: var(--rs-err-text);
        font-size: 13px;
        line-height: 1.5;
      }
      .orphan-tag {
        color: var(--rs-err-text);
        font-size: 11px;
        font-weight: 600;
        flex: none;
      }
      .stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-2) var(--rs-space-4);
        font-size: 13px;
      }
      .stats .k {
        color: var(--secondary-text-color);
      }
      .stats .v {
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      @media (prefers-reduced-motion: reduce) {
        .plan * {
          transition: none;
        }
        .flow-line,
        .flow-tick {
          animation: none;
        }
      }
    `]}connectedCallback(){super.connectedCallback(),this.hass&&!this._loadStarted&&(this._loadStarted=!0,this._load())}willUpdate(e){e.has(`hass`)&&this.hass&&!this._loadStarted&&(this._loadStarted=!0,this._load())}updated(){this._fitPending&&(this._fitPending=!1,this._fitView())}async _load(){if(this.hass){this._loading=!0;try{let e=await this.hass.callWS({type:`thermalaccountant/map/get`});this._applyResponse(e),this._fitPending=!0}catch(e){this._error=B(e,D(`error.unknown`,this.hass.language),this.hass.language)}finally{this._loading=!1}}}_applyResponse(e){this._map=e.map,this._derived=e.derived,this._orphans=e.orphans,this._dirty=!1,this._conflict=!1,this._error=``,this._map.floors.some(e=>e.id===this._floorId)||(this._floorId=this._map.floors[0]?.id??``);let t=this._selResolved();this._sel&&!t&&(this._sel=null),this._targetAreaId&&!this._floor()?.areas.some(e=>e.area_id===this._targetAreaId)&&(this._targetAreaId=this._floor()?.areas[0]?.area_id??``)}_floor(){return this._map?.floors.find(e=>e.id===this._floorId)}get _tileM(){return this._map?Yc[this._map.tile]:.5}get _imperial(){return this._map?.tile===`1ft`}get _unitSuffix(){return this._imperial?`ft`:`m`}_lenDisplay(e){return e==null?null:this._imperial?e/.3048:e}_lenFromDisplay(e){return this._imperial?e*.3048:e}get _lenStep(){return this._imperial?.5:.1}_fmtM2(e){return`${k(e,1,1)} m²`}_fmtM(e){return`${k(this._imperial?e/.3048:e,1,1)} ${this._unitSuffix}`}_setMap(e){this._map=e,this._dirty=!0,this._conflict=!1}_mutate(e){let t=rl(this._map);return e(t),t}_selResolved(){if(!this._sel||!this._map)return null;let e=this._sel;return e.type===`area`?this._map.floors.some(t=>t.areas.some(t=>t.area_id===e.areaId))?e:null:e.type===`edge`?this._map.floors.some(t=>t.edges.some(t=>t.id===e.edgeId))?e:null:e.type===`placement`?this._map.floors.some(t=>t.placements.some(t=>t.id===e.placementId))?e:null:this._map.links.some(t=>t.id===e.linkId)?e:null}_selectedArea(){let e=this._selResolved();if(e?.type===`area`)for(let t of this._map.floors){let n=t.areas.find(t=>t.area_id===e.areaId);if(n)return{floor:t,area:n}}}_selectedEdge(){let e=this._selResolved();if(e?.type===`edge`)for(let t of this._map.floors){let n=t.edges.find(t=>t.id===e.edgeId);if(n)return{floor:t,edge:n}}}_selectedPlacement(){let e=this._selResolved();if(e?.type===`placement`)for(let t of this._map.floors){let n=t.placements.find(t=>t.id===e.placementId);if(n)return{floor:t,placement:n}}}_selectedLink(){let e=this._selResolved();return e?.type===`link`?this._map.links.find(t=>t.id===e.linkId):void 0}_areaName(e){for(let t of this._map?.floors??[]){let n=t.areas.find(t=>t.area_id===e);if(n)return n.name}return this.hass?.areas?.[e]?.name??e}_tempOf(e){let t=this.rooms?.[e]?.live?.current_temp;return typeof t==`number`?t:null}_capacityOf(e){let t=this.rooms?.[e]?.c_ref_wh_per_k;return typeof t==`number`&&t>0?t:200}_rateCPerH(e,t){return Math.abs(e)/this._capacityOf(t)}_targetOf(e){let t=this.rooms?.[e]?.live,n=t?.target_temp??t?.heat_target??t?.cool_target;return typeof n==`number`?n:null}_doorOpen(e,t,n){if(e!==`door`)return!0;if(t){let e=this.hass?.states?.[t]?.state;if(e===`on`||e===`open`)return!0;if(e===`off`||e===`closed`)return!1}return n===`open`}_doorFactor(e,t,n){return e===`door`?this._doorOpen(e,t,n)?1:Qc:1}_boundaryState(e,t,n){return e===`door`&&!this._doorOpen(e,t,n)?`closed`:`open`}_pairScaleWk(e,t,n,r){if(this._dirty||!this._map||!this.boundaryFlow)return null;let i=this.boundaryFlow,a=i[`${e}|${t}|${n}|${r}`]??i[`${t}|${e}|${n}|${r}`]??i[`${e}|${t}`]??i[`${t}|${e}`];if(!a||!(a.g_wk>0))return null;let o=(n,r)=>n===e&&r===t||n===t&&r===e,s=0;for(let e of this._map.floors)for(let t of e.edges){if(t.kind!==n||this._boundaryState(t.kind,t.sensor_entity)!==r)continue;let[i,a]=fl(e,t);if(!i||!a||!o(i.area_id,a.area_id))continue;let c=nl(t,this._tileM,Math.min(i.height_m,a.height_m));s+=Zc(n,c.flow_area_m2)*this._doorFactor(t.kind,t.sensor_entity)}for(let e of this._map.links){if(e.kind!==n||this._boundaryState(e.kind,e.sensor_entity,e.default_state)!==r||!o(e.from.area_id,e.to.area_id))continue;let t=this._map.floors.find(t=>t.id===e.from.floor_id)?.areas.find(t=>t.area_id===e.from.area_id),i=this._map.floors.find(t=>t.id===e.to.floor_id)?.areas.find(t=>t.area_id===e.to.area_id);if(!t||!i)continue;let a=tl(e,this._tileM,t.height_m,i.height_m);s+=Zc(n,a.flow_area_m2)*this._doorFactor(e.kind,e.sensor_entity,e.default_state)}return s>0?a.g_wk/s:null}_edgeHeat(e,t){let[n,r]=fl(t,e);if(!n||!r||e.kind===`window`)return null;let i=this._tempOf(n.area_id),a=this._tempOf(r.area_id);if(i===null||a===null)return null;let o=nl(e,this._tileM,Math.min(n.height_m,r.height_m)),s=Zc(e.kind,o.flow_area_m2)*this._doorFactor(e.kind,e.sensor_entity),c=this._pairScaleWk(n.area_id,r.area_id,e.kind,this._boundaryState(e.kind,e.sensor_entity));return c!==null&&(s*=c),{watts:$c(s,i,a),from:n,to:r}}_linkHeat(e){let t=this._map?.floors.find(t=>t.id===e.from.floor_id)?.areas.find(t=>t.area_id===e.from.area_id),n=this._map?.floors.find(t=>t.id===e.to.floor_id)?.areas.find(t=>t.area_id===e.to.area_id);if(!t||!n)return null;let r=this._tempOf(t.area_id),i=this._tempOf(n.area_id);if(r===null||i===null)return null;let a=tl(e,this._tileM,t.height_m,n.height_m),o=Zc(e.kind,a.flow_area_m2)*this._doorFactor(e.kind,e.sensor_entity,e.default_state),s=this._pairScaleWk(t.area_id,n.area_id,e.kind,this._boundaryState(e.kind,e.sensor_entity,e.default_state));return s!==null&&(o*=s),{watts:$c(o,r,i),fromName:t.name,toName:n.name}}async _saveMap(e){let t=this.hass.language;if(e.floors.flatMap(e=>e.areas).find(e=>e.cells.length===0))return this._error=D(`map.error.empty_area`,t),!1;this._busy=!0,z(this,`saving`);let n=this._map?Sl(this._map):null,r=Sl(e);try{let e=await this.hass.callWS({type:`thermalaccountant/map/save`,expected_revision:this._map.revision,map:r.map});this._applyResponse(e);let i=n?.offsets[this._floorId];return i&&(i.dx||i.dy)&&(this._view={...this._view,x:this._view.x+i.dx,y:this._view.y+i.dy}),z(this,`saved`),$i(this,D(`map.saved`,t),t),!0}catch(e){return z(this,`error`),e?.code===`revision_conflict`&&(this._conflict=!0),this._error=B(e,D(`error.unknown`,t),t),!1}finally{this._busy=!1}}async _onModeChanged(e){if(this._map&&e!==this._map.tile)try{this._preview=await this.hass.callWS({type:`thermalaccountant/map/mode_preview`,tile:e,map:Sl(this._map).map}),this._previewTile=e}catch(e){this._error=B(e,D(`error.unknown`,this.hass.language),this.hass.language)}}async _confirmModeSwitch(){let e=this._preview,t=this._previewTile;if(this._preview=null,this._previewTile=null,!e||!t||!this._map)return;let n=this.hass.language;if(this._dirty)await this._saveMap(e.map)&&($i(this,D(`map.mode.switched`,n),n),this._fitPending=!0);else{this._busy=!0,z(this,`saving`);try{let e=await this.hass.callWS({type:`thermalaccountant/map/mode_switch`,tile:t,expected_revision:this._map.revision});this._applyResponse(e),z(this,`saved`),$i(this,D(`map.mode.switched`,n),n),this._fitPending=!0}catch(e){z(this,`error`),e?.code===`revision_conflict`&&(this._conflict=!0),this._error=B(e,D(`error.unknown`,n),n)}finally{this._busy=!1}}}_addFloor(){if(!this._map)return;let e=il(`floor`,new Set(this._map.floors.map(e=>e.id))),t=this._map.floors.length?Math.max(...this._map.floors.map(e=>e.level))+1:0,n=D(`map.floor.new_name`,this.hass.language,{n:this._map.floors.length+1});this._setMap(this._mutate(r=>{r.floors.push({id:e,name:n,level:t,areas:[],edges:[],placements:[]})})),this._floorId=e,this._sel=null,this._targetAreaId=``,this._edgeFrom=null,this._fitPending=!0}_deleteFloor(e){let t=this.hass.language;this._confirm={heading:D(`map.floor.delete`,t),message:D(`map.floor.delete_message`,t),label:D(`map.floor.delete`,t)},this._confirmAction=()=>{this._setMap(this._mutate(t=>{t.floors=t.floors.filter(t=>t.id!==e),t.links=t.links.filter(t=>t.from.floor_id!==e&&t.to.floor_id!==e)})),this._sel=null,this._linkFrom=null,this._floorId=this._map?.floors[0]?.id??``,this._targetAreaId=this._floor()?.areas[0]?.area_id??``,this._fitPending=!0}}_theme(){if(this._planTheme)return this._planTheme;try{let e=localStorage.getItem(`thermalaccountant.planTheme`);if(e===`dark`||e===`light`)return e}catch{}return this.hass?.themes?.darkMode===!1?`light`:`dark`}_palette(){return Uc[this._theme()]}_planStyle(){let e=this._palette();return[`--plan-canvas:${e.canvas}`,`--plan-grid-minor:${e.gridMinor}`,`--plan-grid-major:${e.gridMajor}`,`--plan-ink-light:${e.inkLight}`,`--plan-accent:${e.accent}`].join(`;`)}_togglePlanTheme(){let e=this._theme()===`dark`?`light`:`dark`;this._planTheme=e;try{localStorage.setItem(`thermalaccountant.planTheme`,e)}catch{}}_paletteColor(){let e=this._map?.floors.reduce((e,t)=>e+t.areas.length,0)??0,t=Wc[this._theme()];return t[e%t.length]}_addAreaEntry(e,t){let n=this._floor();n&&this._map&&(this._map.floors.some(t=>t.areas.some(t=>t.area_id===e))||(this._setMap(this._mutate(r=>{r.floors.find(e=>e.id===n.id).areas.push({area_id:e,name:t,color:this._paletteColor(),height_m:this._newAreaHeightM,cells:[]})})),this._targetAreaId=e,this._sel={type:`area`,areaId:e},this._tool=`paint`))}async _createAreaFromName(){let e=this._newAreaName.trim();if(!e||!this.hass)return;let t=this.hass.language,n=this._floor()?.ha_floor_id;try{let t=Object.values(this.hass.areas??{}).find(t=>t.name.toLocaleLowerCase()===e.toLocaleLowerCase()&&(!n||t.floor_id===n)),r=t?.area_id??``,i=t?.name??e;if(!r){let t=await this.hass.callWS({type:`config/area_registry/create`,name:e,...n?{floor_id:n}:{}});r=t.area_id,i=t.name||e}if(!r)return;this.rooms?.[r]||(await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:r}),this.dispatchEvent(new CustomEvent(`room-created`,{bubbles:!0,composed:!0}))),this._error=``,this._addAreaEntry(r,i),this._newAreaName=``}catch(e){this._error=B(e,D(`error.unknown`,t),t)}}_deleteSelectedArea(){let e=this._selectedArea();if(!e)return;let t=this.hass.language;this._confirm={heading:D(`map.area.delete`,t),message:D(`map.area.delete_message`,t),label:D(`map.area.delete`,t)},this._confirmAction=()=>{let{floor:t,area:n}=e;this._setMap(this._mutate(e=>{let r=e.floors.find(e=>e.id===t.id);r.areas=r.areas.filter(e=>e.area_id!==n.area_id),r.placements=r.placements.filter(e=>e.area_id!==n.area_id),vl(e,t.id)})),this._targetAreaId===n.area_id&&(this._targetAreaId=this._floor()?.areas[0]?.area_id??``),this._sel=null}}_toGrid(e){let t=this.renderRoot.querySelector(`svg.plan`);if(!t)return null;let n=t.getScreenCTM();if(!n)return null;let r=new DOMPoint(e.clientX,e.clientY).matrixTransform(n.inverse());return{x:r.x,y:r.y}}_fitView(){let e=this._floor(),t=this.renderRoot.querySelector(`svg.plan`),n=t&&t.clientWidth>0?t.clientHeight/t.clientWidth:.7,r=_l(e),i=1.5,a=Math.max(r.w+i*2,6),o=a*n;o<r.h+i*2&&(o=r.h+i*2,a=o/n),this._view={x:r.x+r.w/2-a/2,y:r.y+r.h/2-o/2,w:a,h:o}}_zoom(e,t){let n=this._view,r=Math.min(600,Math.max(1.5,n.w*e)),i=r*(n.h/n.w),a=t??{x:n.x+n.w/2,y:n.y+n.h/2},o=(a.x-n.x)/n.w,s=(a.y-n.y)/n.h;this._view={x:a.x-o*r,y:a.y-s*i,w:r,h:i}}_onWheel(e){e.preventDefault();let t=this._toGrid(e);this._zoom(e.deltaY>0?1.15:1/1.15,t??void 0)}_cellsBetween(e,t){let n=Math.max(1,Math.ceil(Math.max(Math.abs(t.x-e.x),Math.abs(t.y-e.y))*2)),r=[];for(let i=1;i<=n;i++)r.push({x:Math.floor(e.x+(t.x-e.x)*i/n),y:Math.floor(e.y+(t.y-e.y)*i/n)});return r}_applyPaint(e){if(!this._targetAreaId)return;let t=yl(this._map,this._floorId,this._targetAreaId,e.x,e.y);t!==this._map&&this._setMap(t)}_applyErase(e){let t=Cl(this._map,this._floorId,e.x,e.y);t!==this._map&&(this._setMap(t),this._floor()?.areas.some(e=>e.area_id===this._targetAreaId)||(this._targetAreaId=this._floor()?.areas[0]?.area_id??``))}_applyEdgeBorder(e,t){let n=this._floor();if(!n)return;if(t){let t=sl(e),r=n.edges.find(e=>sl(e)===t);if(!r)return;this._setMap(this._mutate(e=>{let t=e.floors.find(e=>e.id===n.id);t.edges=t.edges.filter(e=>e.id!==r.id)})),this._sel?.type===`edge`&&this._sel.edgeId===r.id&&(this._sel=null);return}let{map:r,edgeId:i}=wl(this._map,n.id,e,this._edgeKind);i&&(this._setMap(r),this._sel={type:`edge`,edgeId:i})}_edgeClick(e){let t=this._floor();if(!t)return;let n=ol(e);if(!pl(t,n))return;if(!this._edgeFrom){this._edgeFrom=n,this._sel=null;return}let r=cl(this._edgeFrom,n);r?(this._applyEdgeSpan(r.filter(e=>pl(t,e))),this._edgeFrom=null):this._edgeFrom=n}_applyEdgeSpan(e){let t=this._floor();if(!t||!e.length)return;let n=this._map,r=null;for(let i of e){let e=wl(n,t.id,i,this._edgeKind);e.edgeId&&(n=e.map,r=e.edgeId)}r&&(this._setMap(n),this._sel={type:`edge`,edgeId:r})}_placeAt(e){let t=this._floor(),n=this.hass.language,r=t?dl(t,e.x,e.y):void 0;if(!t||!r){this._error=D(`map.link.cell_error`,n);return}if(this._error=``,this._placementKind===`entity`){if(!this._pendingEntity){this._error=D(`map.placement.pick_entity_hint`,n);return}let i=il(`p`,new Set(this._map.floors.flatMap(e=>e.placements.map(e=>e.id)))),a=this._pendingEntity;this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).placements.push({id:i,area_id:r.area_id,x:e.x,y:e.y,kind:`entity`,entity_id:a})})),this._sel={type:`placement`,placementId:i};return}let i=this._pendingLabel.trim();if(!i){this._error=D(`map.placement.label_required`,n);return}let a=il(`p`,new Set(this._map.floors.flatMap(e=>e.placements.map(e=>e.id)))),o=this._pendingIcon.trim(),s=this._pendingColor;this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).placements.push({id:a,area_id:r.area_id,x:e.x,y:e.y,kind:`object`,label:i,...o?{icon:o}:{},color:s})})),this._sel={type:`placement`,placementId:a}}_linkAt(e){let t=this._floor(),n=this.hass.language,r=t?dl(t,e.x,e.y):void 0;if(!t||!r){this._error=D(`map.link.cell_error`,n);return}this._error=``;let i={floor_id:t.id,area_id:r.area_id,x:e.x,y:e.y};if(!this._linkFrom){this._linkFrom=i;return}if(this._linkFrom.floor_id===t.id){$i(this,D(`map.link.same_floor_error`,n),n);return}let a=il(`l`,new Set(this._map.links.map(e=>e.id))),o=this._linkFrom,s=this._linkKind;this._setMap(this._mutate(e=>{e.links.push({id:a,kind:s,from:o,to:i})})),this._linkFrom=null,this._sel={type:`link`,linkId:a}}_selectAt(e){let t=this._floor();if(!t)return;let n=Math.floor(e.x),r=Math.floor(e.y),i=t.placements.find(e=>e.x===n&&e.y===r);if(i){this._sel={type:`placement`,placementId:i.id};return}let a=this._map.links.find(e=>e.from.floor_id===t.id&&e.from.x===n&&e.from.y===r||e.to.floor_id===t.id&&e.to.x===n&&e.to.y===r);if(a){this._sel={type:`link`,linkId:a.id};return}let o=sl(hl(e.x,e.y)),s=t.edges.find(e=>sl(e)===o);if(s){this._sel={type:`edge`,edgeId:s.id};return}let c=dl(t,n,r);c?(this._sel={type:`area`,areaId:c.area_id},this._targetAreaId=c.area_id):this._sel=null}_onPointerDown(e){if(!this._map||!this._floor())return;this._tool!==`edge`&&(this._edgeFrom=null),this._tool!==`paint`&&(this._recentPaint=null);let t=this._toGrid(e);if(!t)return;let n=e.currentTarget;try{n.setPointerCapture(e.pointerId)}catch{}this._lastGrid=t,this._downClient={x:e.clientX,y:e.clientY};let r={x:Math.floor(t.x),y:Math.floor(t.y)};if(e.button===1||this._tool===`select`)this._drag=this._tool===`select`?`select`:`pan`;else switch(this._tool){case`paint`:{let e=this._map;dl(this._floor(),r.x,r.y)||(this._recentPaint={x:r.x,y:r.y,at:Date.now(),before:e,dirty:this._dirty}),this._drag=`paint`,this._applyPaint(r);break}case`erase`:this._drag=`erase`,this._applyErase(r);break;case`edge`:this._edgeClick(hl(t.x,t.y));break;case`edgeErase`:this._drag=`edgeErase`,this._applyEdgeBorder(ol(hl(t.x,t.y)),!0);break;case`place`:this._placeAt(r);break;case`link`:this._linkAt(r)}}_onPointerMove(e){let t=this._toGrid(e);if(!t)return;let n=Math.floor(t.x),r=Math.floor(t.y);if(this._hover&&this._hover.x===n&&this._hover.y===r||(this._hover={x:n,y:r}),this._drag&&this._lastGrid){if(this._drag===`pan`||this._drag===`select`){if(this._drag===`pan`||this._downClientMoved(e)){let e=this._view;this._view={...e,x:e.x-(t.x-this._lastGrid.x),y:e.y-(t.y-this._lastGrid.y)}}}else if(this._drag===`paint`||this._drag===`erase`)for(let e of this._cellsBetween(this._lastGrid,t))this._drag===`paint`?this._applyPaint(e):this._applyErase(e);else{let e=this._drag===`edgeErase`;for(let n of this._cellsBetween(this._lastGrid,t))this._applyEdgeBorder(ol(hl(n.x+.5,n.y+.5)),e);this._applyEdgeBorder(ol(hl(t.x,t.y)),e)}this._lastGrid=t}}_onDoubleClick(e){if(this._tool!==`paint`)return;let t=this._toGrid(e);t&&this._fillAt({x:Math.floor(t.x),y:Math.floor(t.y)})}_fillAt(e){if(!this._map||!this._floor())return;let t=this.hass.language;if(!this._targetAreaId){this._error=D(`map.fill.no_target`,t);return}let n=this._recentPaint,r=n&&n.x===e.x&&n.y===e.y&&Date.now()-n.at<1e3?n:null,i=r?r.before:this._map,a=xl(i,this._floorId,this._targetAreaId,e.x,e.y);a.ok?(this._recentPaint=null,this._error=``,this._setMap(a.map),this._sel={type:`area`,areaId:this._targetAreaId}):(r&&(this._map=i,this._dirty=r.dirty,this._recentPaint=null),this._error=D(a.reason===`occupied`?`map.fill.occupied`:`map.fill.open`,t))}_downClientMoved(e){return this._downClient?Math.hypot(e.clientX-this._downClient.x,e.clientY-this._downClient.y)>4:!1}_onPointerUp(e){let t=this._drag===`select`,n=this._downClientMoved(e);if(this._drag=null,this._downClient=null,this._lastGrid=null,t&&!n){let t=this._toGrid(e);t&&this._selectAt(t)}}_patchArea(e,t){this._setMap(this._mutate(n=>{for(let r of n.floors){let n=r.areas.find(t=>t.area_id===e);n&&Object.assign(n,t)}}))}_patchEdge(e,t){this._setMap(this._mutate(n=>{for(let r of n.floors){let n=r.edges.find(t=>t.id===e);if(n){Object.assign(n,t);for(let e of Object.keys(t))t[e]===void 0&&delete n[e];n.kind!==`window`&&delete n.sill_m}}}))}_patchLink(e,t){this._setMap(this._mutate(n=>{let r=n.links.find(t=>t.id===e);if(r){Object.assign(r,t);for(let e of Object.keys(t))t[e]===void 0&&delete r[e]}}))}_deleteEdge(e){this._setMap(this._mutate(t=>{for(let n of t.floors)n.edges=n.edges.filter(t=>t.id!==e)})),this._sel=null}_deletePlacement(e){this._setMap(this._mutate(t=>{for(let n of t.floors)n.placements=n.placements.filter(t=>t.id!==e)})),this._sel=null}_deleteLink(e){let t=this.hass.language;this._confirm={heading:D(`map.link.delete`,t),message:D(`map.link.delete_message`,t),label:D(`map.link.delete`,t)},this._confirmAction=()=>{this._setMap(this._mutate(t=>{t.links=t.links.filter(t=>t.id!==e)})),this._sel=null}}_askConfirm(){let e=this._confirmAction;this._confirm=null,this._confirmAction=null,e?.()}_toolOptions(e){return[{value:`select`,label:D(`map.tool.select`,e),icon:`mdi:cursor-default`},{value:`paint`,label:D(`map.tool.paint`,e),icon:`mdi:brush`},{value:`erase`,label:D(`map.tool.erase`,e),icon:`mdi:eraser`},{value:`edge`,label:D(`map.tool.edge`,e),icon:`mdi:transit-connection-horizontal`},{value:`edgeErase`,label:D(`map.tool.edge_erase`,e),icon:`mdi:link-off`},{value:`place`,label:D(`map.tool.place`,e),icon:`mdi:plus-circle-outline`},{value:`link`,label:D(`map.tool.link`,e),icon:`mdi:stairs`}]}_edgeStroke(e,t){let n=this._palette();if(e.kind===`window`)return n.edgeWindow;if(e.kind===`door`)return n.edgeDoor;let[r,i]=fl(t,e);return r&&i?n.edgeOpening:n.edgeExternal}_edgeRect(e,t=0){let n=1/3+t;return e.y1===e.y2?{x:e.x1,y:e.y1-n,width:e.x2-e.x1,height:n*2}:{x:e.x1-n,y:e.y1,width:n*2,height:e.y2-e.y1}}_areaOutlinePath(e){let t=new Set(e.map(([e,t])=>`${e},${t}`)),n=[];for(let[r,i]of e)t.has(`${r},${i-1}`)||n.push(`M${r} ${i}H${r+1}`),t.has(`${r},${i+1}`)||n.push(`M${r} ${i+1}H${r+1}`),t.has(`${r-1},${i}`)||n.push(`M${r} ${i}V${i+1}`),t.has(`${r+1},${i}`)||n.push(`M${r+1} ${i}V${i+1}`);return n.join(` `)}_renderPlan(e){let t=this._floor(),n=this._view,r=this._palette(),i=this._planStyle();if(!t)return v`<div class="plan-empty" style=${i}>
        <p>${D(`map.area.none_on_floor`,e)}</p>
        <ha-button @click=${this._addFloor}>${D(`map.floor.add`,e)}</ha-button>
      </div>`;let a=new Map;for(let e of t.areas){let t=this._tempOf(e.area_id);t!==null&&a.set(e.area_id,t)}let o=new Set((this._orphans?.areas??[]).map(e=>e.area_id)),s=new Set((this._orphans?.placements??[]).map(e=>e.id)),c=new Set((this._orphans?.sensors??[]).map(e=>e.id)),l=this._selResolved(),u=Math.floor(n.x),d=Math.ceil(n.x+n.w),f=Math.floor(n.y),p=Math.ceil(n.y+n.h),m=Math.max(.16,n.w/55),h=Math.max(.14,m*.78),ee=[];if(d-u<=220&&p-f<=220){let e=d-u>90||p-f>90;for(let t=u;t<=d;t++)e&&t%5!=0||ee.push(y`<line
            x1=${t}
            y1=${f}
            x2=${t}
            y2=${p}
            class="grid-line ${t%5==0?`major`:``}"
          ></line>`);for(let t=f;t<=p;t++)e&&t%5!=0||ee.push(y`<line
            x1=${u}
            y1=${t}
            x2=${d}
            y2=${t}
            class="grid-line ${t%5==0?`major`:``}"
          ></line>`)}let g=(this._tool===`edge`||this._tool===`edgeErase`)&&this._hover?ol(hl(this._hover.x+.5,this._hover.y+.5)):null,te=this._tool===`edge`&&this._edgeFrom&&g?(cl(this._edgeFrom,g)??[]).filter(e=>pl(t,e)):[];return v`
      <svg
        class="plan"
        style=${i}
        viewBox="${n.x} ${n.y} ${n.w} ${n.h}"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label=${D(`map.tool.select`,e)}
        @pointerdown=${this._onPointerDown}
        @pointermove=${this._onPointerMove}
        @pointerup=${this._onPointerUp}
        @pointercancel=${this._onPointerUp}
        @pointerleave=${()=>this._hover=null}
        @wheel=${this._onWheel}
        @dblclick=${this._onDoubleClick}
      >
        <rect
          class="plan-bg"
          x=${n.x-50}
          y=${n.y-50}
          width=${n.w+100}
          height=${n.h+100}
        ></rect>
        ${ee}
        ${t.areas.flatMap(e=>e.cells.map(([t,n])=>{let r=`${e.area_id}:${t},${n}`;return y`<rect
              data-cell=${r}
              x=${t}
              y=${n}
              width="1"
              height="1"
              fill=${e.color}
              stroke="none"
              shape-rendering="crispEdges"
            ></rect>`}))}
        ${t.areas.map(e=>{if(!e.cells.length)return b;let{ink:t}=Jc(e.color),n=o.has(e.area_id),i=l?.type===`area`&&l.areaId===e.area_id,a=this._areaOutlinePath(e.cells);return y`${i?y`<path
                    class="area-outline"
                    d=${a}
                    stroke=${r.inkDark}
                    stroke-width="5"
                  ></path>`:b}<path
              class="area-outline ${i?`selected`:``}"
              d=${a}
              stroke=${n?r.error:i?r.accent:t}
              stroke-width=${i?`2.5`:`1.5`}
              stroke-dasharray=${n?`6 4`:b}
            ></path>`})}
        ${t.areas.map(e=>{if(!e.cells.length)return b;let{ink:t,halo:n}=Jc(e.color),r=a.get(e.area_id),i=this._targetOf(e.area_id),o=this._overlay&&(r!==void 0||i!==null)?[r===void 0?null:`${k(r,1,1)} °C`,i===null?null:`(${k(i,1,1)} °C)`].filter(e=>e!==null).join(` `):``,s=e.cells.reduce((e,t)=>e+t[0],0)/e.cells.length+.5,c=e.cells.reduce((e,t)=>e+t[1],0)/e.cells.length+.5,l=m*.72,u=o?c-m*.42:c,d=c+m*.6;return y`<text
              class="area-label"
              x=${s}
              y=${u}
              text-anchor="middle"
              dominant-baseline="central"
              fill=${t}
              stroke=${n}
              stroke-width=${m*.16}
              font-size=${m}
              >${e.name}</text
            >${o?y`<text
                    class="area-label area-reading"
                    x=${s}
                    y=${d}
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill=${t}
                    stroke=${n}
                    stroke-width=${l*.16}
                    font-size=${l}
                    >${o}</text
                  >`:b}`})}
        ${this._hover&&this._tool!==`edge`&&this._tool!==`edgeErase`?y`<rect
                x=${this._hover.x}
                y=${this._hover.y}
                width="1"
                height="1"
                fill="none"
                stroke=${r.accent}
                stroke-width="1.5"
                vector-effect="non-scaling-stroke"
              ></rect>`:b}
        ${this._tool===`edge`&&this._edgeFrom?(()=>{let e=this._edgeRect(this._edgeFrom);return y`<rect
                  x=${e.x}
                  y=${e.y}
                  width=${e.width}
                  height=${e.height}
                  fill=${r.accent}
                  fill-opacity="0.45"
                  stroke=${r.accent}
                  stroke-width="2"
                  vector-effect="non-scaling-stroke"
                ></rect>`})():b}
        ${te.map(e=>{let t=this._edgeRect(e);return y`<rect
            x=${t.x}
            y=${t.y}
            width=${t.width}
            height=${t.height}
            fill=${r.accent}
            fill-opacity="0.2"
            stroke=${r.accent}
            stroke-width="1.5"
            vector-effect="non-scaling-stroke"
            stroke-dasharray="6 4"
          ></rect>`})}
        ${g&&pl(t,g)?(()=>{let e=this._edgeRect(g);return y`<rect
                  x=${e.x}
                  y=${e.y}
                  width=${e.width}
                  height=${e.height}
                  fill=${r.accent}
                  fill-opacity="0.25"
                  stroke=${r.accent}
                  stroke-width="1.5"
                  vector-effect="non-scaling-stroke"
                  stroke-dasharray="6 4"
                ></rect>`})():b}
        ${t.edges.map(e=>{let n=l?.type===`edge`&&l.edgeId===e.id,i=c.has(e.id),[a,o]=fl(t,e),s=this._edgeRect(e),u=this._edgeRect(e,.04),d=this._edgeRect(e,.12),f=b;if(this._overlay&&!i){let n=this._edgeHeat(e,t);if(n&&Math.abs(n.watts)>=.5){let i=e.y1===e.y2,[a]=fl(t,e),o=a?.area_id===n.from.area_id,s=n.watts>0?o:!o,c=Math.min(1,Math.log10(Math.abs(n.watts)+1)/3),l=(e.x1+e.x2)/2,u=(e.y1+e.y2)/2,d=this._rateCPerH(n.watts,n.from.area_id),p=this._rateCPerH(n.watts,n.to.area_id),m=Math.abs(d-p)<.005?`${k(d,2,2)} °C/h`:`${k(d,2,2)}/${k(p,2,2)} °C/h`;f=y`<line
                  class="flow-line ${s?``:`flow-rev`}"
                  x1=${e.x1}
                  y1=${e.y1}
                  x2=${e.x2}
                  y2=${e.y2}
                  stroke=${r.heat}
                  stroke-opacity=${.45+.55*c}
                  stroke-width=${.07+.09*c}
                  stroke-linecap="round"
                  style="animation-duration:${(1.5-.9*c).toFixed(2)}s"
                ></line
                ><text
                  class="flow-label"
                  x=${i?l:l+.45}
                  y=${i?u-.36:u}
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill=${r.inkLight}
                  stroke=${r.inkDark}
                  stroke-width=${h*.18}
                  font-size=${h}
                  >${el(n.watts)} (${m})</text
                >`}else if(!n&&a===null!=(o===null)&&this.outdoorTemp!==null){let n=a??o,i=this._tempOf(n.area_id);if(i!==null&&Math.abs(i-this.outdoorTemp)>=.5){let a=e.y1===e.y2,[o]=fl(t,e),s=o?.area_id===n.area_id,c=a?0:s?-1:1,l=a?s?-1:1:0,u=(e.x1+e.x2)/2,d=(e.y1+e.y2)/2,p=i>this.outdoorTemp,m=Math.min(1,Math.abs(i-this.outdoorTemp)/12);f=y`<line
                  class="flow-tick ${p?``:`flow-rev`}"
                  x1=${u}
                  y1=${d}
                  x2=${u+c*.5}
                  y2=${d+l*.5}
                  stroke=${p?r.heat:r.cool}
                  stroke-opacity=${.45+.55*m}
                  stroke-width="0.08"
                  stroke-linecap="round"
                  style="animation-duration:${(1.4-.8*m).toFixed(2)}s"
                ></line>`}}}return y`${n?y`<rect
                    x=${d.x}
                    y=${d.y}
                    width=${d.width}
                    height=${d.height}
                    fill=${r.accent}
                  ></rect>`:b}<rect
              x=${u.x}
              y=${u.y}
              width=${u.width}
              height=${u.height}
              fill=${r.inkDark}
              shape-rendering="crispEdges"
            ></rect
            ><rect
              x=${s.x}
              y=${s.y}
              width=${s.width}
              height=${s.height}
              fill=${i?r.error:this._edgeStroke(e,t)}
              fill-opacity="1"
              shape-rendering="crispEdges"
            ></rect
            >${f}`})}
        ${this._map.links.filter(e=>e.from.floor_id===t.id||e.to.floor_id===t.id).map(e=>{let n=e.from.floor_id===t.id?e.from:e.to,i=n.x+.5,a=n.y+.5,o=.32,s=l?.type===`link`&&l.linkId===e.id,u=c.has(e.id),d=this._overlay&&!u?this._linkHeat(e):null,f=d===null?0:e.from.floor_id===t.id?d.watts:-d.watts,p=d!==null&&Math.abs(d.watts)>=1;return y`<polygon
              points="${i},${a-o} ${i+o},${a} ${i},${a+o} ${i-o},${a}"
              fill=${u?r.error:r.link}
              stroke=${s?r.accent:r.inkDark}
              stroke-width=${s?.1:.07}
            ></polygon
            >${p?y`<polygon
                      points=${f>0?`${i-.17},${a-o-.08} ${i+.17},${a-o-.08} ${i},${a-o-.32}`:`${i-.17},${a+o+.32} ${i+.17},${a+o+.32} ${i},${a+o+.08}`}
                      fill=${r.link}
                      stroke=${r.inkDark}
                      stroke-width="0.04"
                    ></polygon
                    ><text
                      class="flow-label"
                      x=${i+.48}
                      y=${a}
                      dominant-baseline="central"
                      fill=${r.inkLight}
                      stroke=${r.inkDark}
                      stroke-width=${h*.18}
                      font-size=${h}
                      >${el(d?.watts??0)}</text
                    >`:b}`})}
        ${this._linkFrom&&this._linkFrom.floor_id===t.id?y`<polygon
                points="${this._linkFrom.x+.5},${this._linkFrom.y+.18} ${this._linkFrom.x+.82},${this._linkFrom.y+.5} ${this._linkFrom.x+.5},${this._linkFrom.y+.82} ${this._linkFrom.x+.18},${this._linkFrom.y+.5}"
                fill="none"
                stroke=${r.accent}
                stroke-width="2"
                vector-effect="non-scaling-stroke"
                stroke-dasharray="6 5"
              ></polygon>`:b}
        ${t.placements.map(e=>{let t=s.has(e.id),n=e.kind===`entity`?this.hass?.states?.[e.entity_id??``]?.attributes?.friendly_name??e.entity_id??`?`:e.label??`?`,i=l?.type===`placement`&&l.placementId===e.id,a=t?r.error:e.color??r.placement,{ink:o,halo:c}=Jc(a);return y`<g>
            <title>${n}</title>
            <circle
              cx=${e.x+.5}
              cy=${e.y+.5}
              r="0.27"
              fill=${a}
              stroke=${i?r.accent:r.inkDark}
              stroke-width=${i?.11:.07}
            ></circle
            ><text
              class="place-label"
              x=${e.x+.5}
              y=${e.y+.5}
              text-anchor="middle"
              dominant-baseline="central"
              font-size="0.3"
              fill=${o}
              stroke=${c}
              stroke-width="0.045"
              >${n.slice(0,1).toUpperCase()}</text
            >
          </g>`})}
      </svg>
    `}_renderFloorCard(e){let t=this._floor(),n=Object.values(this.hass?.floors??{}),r=new Map((this._orphans?.floors??[]).map(e=>[e.floor_id,e.ha_floor_id]));return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${D(`map.floors`,e)}</span></summary>
        <div class="stack">
          ${this._map.floors.map(t=>v`<button
                class="row-btn"
                aria-pressed=${t.id===this._floorId?`true`:`false`}
                @click=${()=>{this._floorId=t.id,this._targetAreaId=t.areas[0]?.area_id??``,this._existingAreaId=``,this._edgeFrom=null,this._fitPending=!0}}
              >
                <span class="nm">${t.name||t.id}</span>
                ${r.has(t.id)?v`<span class="orphan-tag">${D(`map.floor.orphan`,e)}</span>`:b}
                <span class="meta">L${t.level}</span>
              </button>`)}
          <ha-button appearance="outlined" @click=${this._addFloor}>
            ${D(`map.floor.add`,e)}
          </ha-button>
        </div>
        ${t?v`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <input
                    class="txt"
                    type="text"
                    aria-label=${D(`map.floor.name`,e)}
                    .value=${t.name}
                    @change=${e=>{let n=e.target.value.trim();n&&this._setMap(this._mutate(e=>{e.floors.find(e=>e.id===t.id).name=n}))}}
                  />
                  <div class="field-grid">
                    <rs-number-field
                      .label=${D(`map.floor.level`,e)}
                      .value=${t.level}
                      .step=${1}
                      .min=${-10}
                      .max=${50}
                      @value-changed=${e=>this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).level=Math.round(e.detail.value)}))}
                    ></rs-number-field>
                    <rs-field .label=${D(`map.floor.ha_floor`,e)}>
                      <select
                        class="txt"
                        .value=${t.ha_floor_id??``}
                        @change=${e=>{let n=e.target.value;this._existingAreaId=``,this._setMap(this._mutate(e=>{let r=e.floors.find(e=>e.id===t.id);n?r.ha_floor_id=n:delete r.ha_floor_id}))}}
                      >
                        <option value="">${D(`map.floor.none`,e)}</option>
                        ${n.map(e=>v`<option
                              value=${e.floor_id}
                              ?selected=${e.floor_id===t.ha_floor_id}
                            >
                              ${e.name}
                            </option>`)}
                      </select>
                    </rs-field>
                  </div>
                  <div class="actions">
                    <ha-button appearance="plain" @click=${()=>this._deleteFloor(t.id)}>
                      ${D(`map.floor.delete`,e)}
                    </ha-button>
                  </div>
                </div>
              `:b}
      </details>
    `}_renderAreasCard(e){let t=this._floor(),n=new Set((this._orphans?.areas??[]).map(e=>e.area_id)),r=new Set(this._map.floors.flatMap(e=>e.areas.map(e=>e.area_id))),i=gl(this.hass?.areas,t?.ha_floor_id,r),a=i.some(e=>e.area_id===this._existingAreaId)?this._existingAreaId:``;return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${D(`map.areas`,e)}</span></summary>
        ${!t||!t.areas.length?v`<p class="note">${D(`map.area.none_on_floor`,e)}</p>`:v`<div class="stack">
                ${t.areas.map(t=>{let r=this._tempOf(t.area_id),i=t.area_id===this._targetAreaId;return v`<button
                    class="row-btn"
                    aria-pressed=${i?`true`:`false`}
                    @click=${()=>{this._targetAreaId=t.area_id,this._sel={type:`area`,areaId:t.area_id},this._tool===`select`&&(this._tool=`paint`)}}
                  >
                    <span class="dot" style="background:${t.color}"></span>
                    <span class="nm">${t.name}</span>
                    ${n.has(t.area_id)?v`<span class="orphan-tag">${D(`map.area.orphan`,e)}</span>`:b}
                    <span class="meta"
                      >${D(`map.area.cells`,e,{count:t.cells.length})}${this._overlay&&r!==null?` · ${k(r,1,1)} °C`:``}</span
                    >
                  </button>`})}
              </div>`}
        ${t?v`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <div class="field-grid">
                    <input
                      class="txt"
                      type="text"
                      placeholder=${D(`map.area.new_name_placeholder`,e)}
                      .value=${this._newAreaName}
                      @input=${e=>this._newAreaName=e.target.value}
                      @keydown=${e=>{e.key===`Enter`&&this._createAreaFromName()}}
                    />
                    <rs-number-field
                      .label=${D(`map.area.height`,e)}
                      .value=${this._lenDisplay(this._newAreaHeightM)}
                      .suffix=${this._unitSuffix}
                      .step=${.5}
                      .min=${this._lenDisplay(.1)??.1}
                      @value-changed=${e=>this._newAreaHeightM=this._lenFromDisplay(e.detail.value)}
                    ></rs-number-field>
                  </div>
                  <ha-button
                    ?disabled=${!this._newAreaName.trim()}
                    @click=${()=>void this._createAreaFromName()}
                  >
                    ${D(`map.area.create`,e)}
                  </ha-button>
                  ${i.length?v`<rs-field .label=${D(`map.area.add_existing`,e)}>
                          <div style="display:flex;gap:var(--rs-space-2)">
                            <select
                              class="txt"
                              .value=${a}
                              @change=${e=>this._existingAreaId=e.target.value}
                            >
                              <option value="">-</option>
                              ${i.map(e=>v`<option
                                    value=${e.area_id}
                                    ?selected=${e.area_id===a}
                                  >
                                    ${e.name}
                                  </option>`)}
                            </select>
                            <ha-button
                              appearance="outlined"
                              ?disabled=${!a}
                              @click=${()=>{let e=this.hass.areas[a];e&&this._addAreaEntry(e.area_id,e.name)}}
                            >
                              ${D(`map.area.add_existing`,e)}
                            </ha-button>
                          </div>
                        </rs-field>`:b}
                </div>
              `:b}
      </details>
    `}_renderPlacementForm(e){return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${D(`map.tool.place`,e)}</span></summary>
        <div class="stack">
          <rs-segmented
            .label=${D(`map.tool.place`,e)}
            .options=${[{value:`entity`,label:D(`map.placement.entity`,e)},{value:`object`,label:D(`map.placement.object`,e)}]}
            .value=${this._placementKind}
            @value-changed=${e=>this._placementKind=e.detail.value}
          ></rs-segmented>
          ${this._placementKind===`entity`?v`<ha-entity-picker
                  .hass=${this.hass}
                  .value=${this._pendingEntity}
                  .label=${D(`map.placement.entity`,e)}
                  @value-changed=${e=>this._pendingEntity=e.detail?.value??``}
                ></ha-entity-picker>`:v`<div class="field-grid">
                  <input
                    class="txt"
                    type="text"
                    placeholder=${D(`map.placement.label`,e)}
                    aria-label=${D(`map.placement.label`,e)}
                    .value=${this._pendingLabel}
                    @input=${e=>this._pendingLabel=e.target.value}
                  />
                  <input
                    class="txt"
                    type="color"
                    aria-label=${D(`map.placement.color`,e)}
                    .value=${this._pendingColor}
                    @input=${e=>this._pendingColor=e.target.value}
                  />
                  <input
                    class="txt"
                    type="text"
                    placeholder=${D(`map.placement.icon`,e)}
                    aria-label=${D(`map.placement.icon`,e)}
                    .value=${this._pendingIcon}
                    @input=${e=>this._pendingIcon=e.target.value}
                  />
                </div>`}
        </div>
      </details>
    `}_measureField(e,t,n,r){return v`<rs-number-field
      allow-empty
      .label=${t}
      .value=${this._lenDisplay(n)}
      .suffix=${this._unitSuffix}
      .step=${this._lenStep}
      .min=${0}
      @value-changed=${e=>r(e.detail.value===null?null:this._lenFromDisplay(e.detail.value))}
    ></rs-number-field>`}_renderSelectedArea(e){let t=this._selectedArea();if(!t)return b;let{area:n,floor:r}=t,i=this._tempOf(n.area_id),a=Tl(r,n,this._tileM),o=this._dirty?void 0:this._derived?.floors.find(e=>e.id===r.id)?.areas[n.area_id];return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${n.name}</span></summary>
        <div class="stack">
          <input
            class="txt"
            type="text"
            aria-label=${D(`map.area.name`,e)}
            .value=${n.name}
            @change=${e=>{let t=e.target.value.trim();t&&this._patchArea(n.area_id,{name:t})}}
          />
          <div class="field-grid">
            <input
              class="txt"
              type="color"
              aria-label=${D(`map.area.color`,e)}
              .value=${n.color.startsWith(`#`)?n.color.slice(0,7):n.color}
              @change=${e=>this._patchArea(n.area_id,{color:e.target.value})}
            />
            <rs-number-field
              .label=${D(`map.area.height`,e)}
              .value=${this._lenDisplay(n.height_m)}
              .suffix=${this._unitSuffix}
              .step=${.5}
              .min=${this._lenDisplay(.1)??.1}
              @value-changed=${e=>this._patchArea(n.area_id,{height_m:this._lenFromDisplay(e.detail.value)})}
            ></rs-number-field>
          </div>
          <div class="stats">
            <span class="k">${D(`map.area.cells`,e,{count:n.cells.length})}</span>
            <span></span>
            <span class="k">${D(`map.stats.area_area`,e)}</span>
            <span class="v">${this._fmtM2(a.floor_area_m2)}</span>
            <span class="k">${D(`map.stats.area_volume`,e)}</span>
            <span class="v">${k(a.volume_m3,1,1)} m³</span>
            <span class="k">${D(`map.stats.perimeter`,e)}</span>
            <span class="v">${this._fmtM(a.perimeter_m)}</span>
            <span class="k">${D(`map.stats.exterior_perimeter`,e)}</span>
            <span class="v"
              >${this._fmtM(o?o.exterior_perimeter_m:a.exterior_perimeter_m)}</span
            >
            ${i===null?b:v`<span class="k"
                      >${D(`map.stats.temp`,e,{value:k(i,1,1)})}</span
                    ><span></span>`}
          </div>
          <div class="actions">
            ${this.rooms?.[n.area_id]?v`<ha-button
                    appearance="outlined"
                    @click=${()=>this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:n.area_id},bubbles:!0,composed:!0}))}
                  >
                    ${D(`map.area.open_room`,e)}
                  </ha-button>`:b}
            <ha-button appearance="plain" @click=${()=>this._deleteSelectedArea()}>
              ${D(`map.area.delete`,e)}
            </ha-button>
          </div>
        </div>
      </details>
    `}_renderSelectedEdge(e){let t=this._selectedEdge();if(!t)return b;let{floor:n,edge:r}=t,[i,a]=fl(n,r),o=i&&a?D(`map.edge.interior`,e,{a:i.name,b:a.name}):D(`map.edge.exterior`,e,{a:(i??a)?.name??`?`}),s=Math.min(i?.height_m??2.5,a?.height_m??i?.height_m??2.5),c=nl(r,this._tileM,s),l=i&&a?Zc(r.kind,c.flow_area_m2):0,u=this._edgeHeat(r,n),d=u&&Math.abs(u.watts)>=.5?` · ${D(`map.flow.now`,e,{value:el(u.watts),from:u.watts>=0?u.from.name:u.to.name,to:u.watts>=0?u.to.name:u.from.name})}`:``,f=u&&i&&a?D(`map.edge.live_rates`,e,{a:i.name,aRate:k((u.watts>=0?-1:1)*Math.abs(u.watts)/this._capacityOf(i.area_id),2,2),b:a.name,bRate:k((u.watts>=0?1:-1)*Math.abs(u.watts)/this._capacityOf(a.area_id),2,2)}):``;return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${o}</span></summary>
        <div class="stack">
          <rs-segmented
            wrap
            .label=${D(`detail.boundaries.kind`,e)}
            .options=${[{value:`opening`,label:D(`detail.boundaries.kind_opening`,e)},{value:`door`,label:D(`detail.boundaries.kind_door`,e)},{value:`window`,label:D(`map.edge.kind_window`,e)}]}
            .value=${r.kind}
            @value-changed=${e=>this._patchEdge(r.id,{kind:e.detail.value})}
          ></rs-segmented>
          <input
            class="txt"
            type="text"
            placeholder=${D(`map.edge.label`,e)}
            aria-label=${D(`map.edge.label`,e)}
            .value=${r.label??``}
            @change=${e=>{let t=e.target.value.trim();this._patchEdge(r.id,{label:t||void 0})}}
          />
          <ha-entity-picker
            .hass=${this.hass}
            .includeDomains=${[`binary_sensor`]}
            .value=${r.sensor_entity??``}
            .label=${D(`map.edge.sensor`,e)}
            @value-changed=${e=>{let t=(e.detail?.value??``).trim();this._patchEdge(r.id,{sensor_entity:t||void 0})}}
          ></ha-entity-picker>
          <rs-field
            .label=${D(`map.edge.boundary_id`,e)}
            .hint=${D(`map.edge.boundary_hint`,e)}
          >
            <input
              class="txt"
              type="text"
              .value=${r.boundary_id??``}
              @change=${e=>{let t=e.target.value.trim();this._patchEdge(r.id,{boundary_id:t||void 0})}}
            />
          </rs-field>
          <div class="field-grid">
            ${this._measureField(e,D(`map.edge.width`,e),r.width_m,e=>this._patchEdge(r.id,{width_m:e??void 0}))}
            ${this._measureField(e,D(`map.edge.height`,e),r.height_m,e=>this._patchEdge(r.id,{height_m:e??void 0}))}
            ${r.kind===`window`?this._measureField(e,D(`map.edge.sill`,e),r.sill_m,e=>this._patchEdge(r.id,{sill_m:e??void 0})):b}
          </div>
          <p class="note">
            ${D(`map.edge.flow_area`,e,{value:k(c.flow_area_m2,2,2)})}
            ${l>0?` · ${D(`map.edge.conductance`,e,{value:k(l,0,0)})}`:``}${d}
          </p>
          ${f?v`<p class="note">${f}</p>`:b}
          <div class="actions">
            <ha-button appearance="plain" @click=${()=>this._deleteEdge(r.id)}>
              ${D(`map.edge.delete`,e)}
            </ha-button>
          </div>
        </div>
      </details>
    `}_renderLinksCard(e){let t=this._selectedLink(),n=``;if(t){let r=this._map.floors.find(e=>e.id===t.from.floor_id)?.areas.find(e=>e.area_id===t.from.area_id)?.height_m,i=this._map.floors.find(e=>e.id===t.to.floor_id)?.areas.find(e=>e.area_id===t.to.area_id)?.height_m;if(r!==void 0&&i!==void 0){let a=tl(t,this._tileM,r,i),o=Zc(t.kind,a.flow_area_m2);n=`${D(`map.link.plan_area`,e,{value:k(a.plan_area_m2,2,2)})} · ${D(`map.edge.flow_area`,e,{value:k(a.flow_area_m2,2,2)})} · ${D(`map.edge.conductance`,e,{value:k(o,0,0)})}`;let s=this._linkHeat(t);s&&Math.abs(s.watts)>=.5&&(n+=` · ${D(`map.flow.now`,e,{value:el(s.watts),from:s.watts>=0?s.fromName:s.toName,to:s.watts>=0?s.toName:s.fromName})}`)}}return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${D(`map.link.title`,e)}</span></summary>
        <div class="stack">
          <rs-segmented
            .label=${D(`detail.boundaries.kind`,e)}
            .options=${[{value:`opening`,label:D(`detail.boundaries.kind_opening`,e)},{value:`door`,label:D(`detail.boundaries.kind_door`,e)}]}
            .value=${t?t.kind:this._linkKind}
            @value-changed=${e=>{let n=e.detail.value;t?this._patchLink(t.id,{kind:n}):this._linkKind=n}}
          ></rs-segmented>
          ${this._linkFrom?v`<p class="note">
                  ${D(`map.link.first_anchor`,e,{floor:this._map.floors.find(e=>e.id===this._linkFrom.floor_id)?.name??``,area:this._areaName(this._linkFrom.area_id)})}
                </p>`:b}
          ${this._map.links.length===0?v`<p class="note">${D(`map.link.none`,e)}</p>`:this._map.links.map(e=>v`<button
                      class="row-btn"
                      aria-pressed=${t?.id===e.id?`true`:`false`}
                      @click=${()=>this._sel={type:`link`,linkId:e.id}}
                    >
                      <span class="nm"
                        >${e.label||`${this._areaName(e.from.area_id)} → ${this._areaName(e.to.area_id)}`}</span
                      >
                      <span class="meta">${e.kind}</span>
                    </button>`)}
          ${t?v`
                  <input
                    class="txt"
                    type="text"
                    placeholder=${D(`map.edge.label`,e)}
                    aria-label=${D(`map.edge.label`,e)}
                    .value=${t.label??``}
                    @change=${e=>{let n=e.target.value.trim();this._patchLink(t.id,{label:n||void 0})}}
                  />
                  <ha-entity-picker
                    .hass=${this.hass}
                    .includeDomains=${[`binary_sensor`]}
                    .value=${t.sensor_entity??``}
                    .label=${D(`map.edge.sensor`,e)}
                    @value-changed=${e=>{let n=(e.detail?.value??``).trim();this._patchLink(t.id,{sensor_entity:n||void 0})}}
                  ></ha-entity-picker>
                  ${t.kind===`door`&&!t.sensor_entity?v`<rs-segmented
                          wrap
                          .label=${D(`map.link.default_state`,e)}
                          .options=${[{value:`open`,label:D(`detail.boundaries.state_open`,e)},{value:`closed`,label:D(`detail.boundaries.state_closed`,e)}]}
                          .value=${t.default_state??`closed`}
                          @value-changed=${e=>this._patchLink(t.id,{default_state:e.detail.value})}
                        ></rs-segmented>`:b}
                  <input
                    class="txt"
                    type="text"
                    placeholder=${D(`map.edge.boundary_id`,e)}
                    aria-label=${D(`map.edge.boundary_id`,e)}
                    .value=${t.boundary_id??``}
                    @change=${e=>{let n=e.target.value.trim();this._patchLink(t.id,{boundary_id:n||void 0})}}
                  />
                  <div class="field-grid">
                    ${this._measureField(e,D(`map.edge.width`,e),t.width_m,e=>this._patchLink(t.id,{width_m:e??void 0}))}
                    ${this._measureField(e,D(`map.edge.height`,e),t.height_m,e=>this._patchLink(t.id,{height_m:e??void 0}))}
                    ${this._measureField(e,D(`map.link.depth`,e),t.depth_m,e=>this._patchLink(t.id,{depth_m:e??void 0}))}
                  </div>
                  ${n?v`<p class="note">${n}</p>`:b}
                  <div class="actions">
                    <ha-button appearance="plain" @click=${()=>this._deleteLink(t.id)}>
                      ${D(`map.link.delete`,e)}
                    </ha-button>
                  </div>
                `:b}
        </div>
      </details>
    `}_renderSelectedPlacement(e){let t=this._selectedPlacement();if(!t)return b;let{placement:n}=t,r=(this._orphans?.placements??[]).some(e=>e.id===n.id),i=n.kind===`entity`?this.hass?.states?.[n.entity_id??``]?.attributes?.friendly_name??n.entity_id??``:n.label??``;return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${i}</span></summary>
        <p class="note">
          ${n.kind===`entity`?D(`map.placement.kind_entity`,e):D(`map.placement.kind_object`,e)}
          · ${this._areaName(n.area_id)}
          ${r?` · ${D(`map.area.orphan`,e)}`:``}
        </p>
        <div class="actions">
          <ha-button appearance="plain" @click=${()=>this._deletePlacement(n.id)}>
            ${D(`map.placement.delete`,e)}
          </ha-button>
        </div>
      </details>
    `}_renderStatsAndOrphans(e){let t=(()=>{if(!this._dirty&&this._derived)return{area:this._derived.floor_area_m2,volume:this._derived.volume_m3};let e=0,t=0;for(let n of this._map?.floors??[])for(let r of n.areas){let n=r.cells.length*this._tileM*this._tileM;e+=n,t+=n*r.height_m}return{area:e,volume:t}})(),n=this._orphans,r=n?n.areas.length+n.floors.length+n.placements.length+n.sensors.length:0;return v`
      <details class="card collapsible" open>
        <summary><span class="card-title">${D(`map.stats.house_area`,e)}</span></summary>
        <div class="stats">
          <span class="k">${D(`map.stats.house_area`,e)}</span>
          <span class="v">${this._fmtM2(t.area)}</span>
          <span class="k">${D(`map.stats.house_volume`,e)}</span>
          <span class="v">${k(t.volume,1,1)} m³</span>
        </div>
        ${this._overlay?v`<p class="note">${D(`map.flow.legend`,e)}</p>
                ${this.outdoorTemp===null?b:v`<p class="note">${D(`map.flow.exterior`,e)}</p>`}`:b}
        ${r?v`<h3 class="card-title" style="margin-top: var(--rs-space-4)">
                  ${D(`map.orphans.title`,e)}
                </h3>
                <div class="stack">
                  ${(n?.areas??[]).map(t=>v`<p class="warn-text">
                        ${D(`map.orphans.area`,e,{name:t.name})}
                      </p>`)}
                  ${(n?.floors??[]).map(t=>v`<p class="warn-text">
                        ${D(`map.orphans.floor`,e,{name:this._map?.floors.find(e=>e.id===t.floor_id)?.name??t.floor_id})}
                      </p>`)}
                  ${(n?.placements??[]).map(t=>v`<p class="warn-text">
                        ${D(`map.orphans.placement`,e,{id:t.id})}
                      </p>`)}
                  ${(n?.sensors??[]).map(t=>v`<p class="warn-text">
                        ${D(`map.orphans.sensor`,e,{id:t.id})}
                      </p>`)}
                </div>`:b}
      </details>
    `}render(){let e=this.hass?.language??`en`;if(this._loading&&!this._map)return v`<div class="card">${D(`map.loading`,e)}</div>`;if(!this._map)return v`
        <div class="card" role="alert">
          <p class="warn-text">${D(`map.load_error`,e,{error:this._error})}</p>
          <ha-button @click=${()=>void this._load()}>${D(`common.retry`,e)}</ha-button>
        </div>
      `;let t=this._floor()?.areas.find(e=>e.area_id===this._targetAreaId),n={select:`map.hint.select`,paint:`map.hint.paint`,erase:`map.hint.erase`,edge:`map.hint.edge`,edgeErase:`map.hint.edge_erase`,place:`map.hint.place`,link:`map.hint.link`}[this._tool];return v`
      ${this._error?v`<p class="rs-alert" role="alert">${this._error}</p>`:b}
      ${this._conflict?v`<div class="card" style="margin-bottom: var(--rs-space-4)">
              <p class="warn-text">${D(`error.revision_conflict`,e)}</p>
              <div class="actions">
                <ha-button @click=${()=>void this._load()}
                  >${D(`map.reload`,e)}</ha-button
                >
              </div>
            </div>`:b}
      <div class="layout">
        <div class="card">
          <div class="toolbar">
            <rs-segmented
              wrap
              .label=${D(`map.tool.select`,e)}
              .options=${this._toolOptions(e)}
              .value=${this._tool}
              @value-changed=${e=>{this._tool=e.detail.value,this._edgeFrom=null,this._recentPaint=null,this._error=``}}
            ></rs-segmented>
          </div>
          ${this._tool===`edge`||this._tool===`edgeErase`?v`<div class="toolbar">
                  <rs-segmented
                    .label=${D(`detail.boundaries.kind`,e)}
                    .options=${[{value:`opening`,label:D(`detail.boundaries.kind_opening`,e)},{value:`door`,label:D(`detail.boundaries.kind_door`,e)},{value:`window`,label:D(`map.edge.kind_window`,e)}]}
                    .value=${this._edgeKind}
                    @value-changed=${e=>this._edgeKind=e.detail.value}
                  ></rs-segmented>
                </div>`:b}
          <div class="toolbar">
            <rs-icon-button
              icon="mdi:magnify-minus-outline"
              .label=${D(`map.zoom_out`,e)}
              @click=${()=>this._zoom(1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:magnify-plus-outline"
              .label=${D(`map.zoom_in`,e)}
              @click=${()=>this._zoom(1/1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:fullscreen"
              .label=${D(`map.fit`,e)}
              @click=${()=>this._fitView()}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:thermometer"
              .label=${D(`map.overlay`,e)}
              .pressed=${this._overlay}
              @click=${()=>this._overlay=!this._overlay}
            ></rs-icon-button>
            <rs-icon-button
              icon=${this._theme()===`dark`?`mdi:weather-night`:`mdi:white-balance-sunny`}
              .label=${D(`map.plan_theme`,e)}
              .pressed=${this._theme()===`dark`}
              @click=${()=>this._togglePlanTheme()}
            ></rs-icon-button>
            <span class="grow"></span>
            <rs-segmented
              .label=${D(`map.mode.label`,e)}
              .options=${[{value:`0.5m`,label:D(`map.mode.metric`,e)},{value:`1ft`,label:D(`map.mode.imperial`,e)}]}
              .value=${this._map.tile}
              @value-changed=${e=>void this._onModeChanged(e.detail.value)}
            ></rs-segmented>
          </div>
          ${this._renderPlan(e)}
          <div class="hint-bar">
            <span>
              ${this._linkFrom&&this._tool===`link`?D(`map.link.first_anchor`,e,{floor:this._map.floors.find(e=>e.id===this._linkFrom.floor_id)?.name??``,area:this._areaName(this._linkFrom.area_id)}):D(n,e)}
              ${this._tool===`paint`&&t?` ${D(`map.area.paint_target`,e)}: ${t.name}`:``}
            </span>
            <span>
              ${this._hover?`${this._hover.x}, ${this._hover.y}`:``}${this._dirty?` · ${D(`map.unsaved`,e)}`:``}
            </span>
          </div>
          <div class="toolbar" style="margin-top: var(--rs-space-3)">
            ${this._dirty?v`<ha-button appearance="plain" @click=${()=>void this._load()}>
                    ${D(`map.reload`,e)}
                  </ha-button>`:b}
            <span class="grow"></span>
            <ha-button
              variant="brand"
              ?disabled=${this._busy||!this._dirty}
              @click=${()=>void this._saveMap(this._map)}
            >
              ${D(`map.save`,e)}
            </ha-button>
          </div>
        </div>

        <div>
          ${this._renderFloorCard(e)} ${this._renderAreasCard(e)} ${this._renderSelectedArea(e)}
          ${this._renderSelectedEdge(e)} ${this._renderSelectedPlacement(e)}
          ${this._renderLinksCard(e)} ${this._renderPlacementForm(e)}
          ${this._selResolved()?b:v`<details class="card collapsible" open>
                  <summary><span class="card-title">${D(`map.selection`,e)}</span></summary>
                  <p class="note">${D(`map.selected.none`,e)}</p>
                </details>`}
          ${this._renderStatsAndOrphans(e)}
        </div>
      </div>

      <rs-edit-dialog
        .open=${this._preview!==null}
        .heading=${D(`map.mode.preview_title`,e)}
        @rs-dialog-closed=${()=>{this._preview=null,this._previewTile=null}}
      >
        <p>${D(`map.mode.preview_body`,e)}</p>
        ${(this._preview?.height_changes??[]).length?v`<div class="stack">
                ${(this._preview.height_changes??[]).slice(0,8).map(t=>v`<p class="note">
                      ${D(`map.mode.height_change`,e,{name:this._areaName(t.area_id),old:k(t.old_height_m,2,2),new:k(t.new_height_m,2,2)})}
                    </p>`)}
                ${(this._preview.height_changes??[]).length>8?v`<p class="note">
                        ${D(`map.mode.more_changes`,e,{count:(this._preview.height_changes??[]).length-8})}
                      </p>`:b}
              </div>`:b}
        <div class="actions" style="justify-content:flex-end">
          <ha-button
            appearance="plain"
            @click=${()=>{this._preview=null,this._previewTile=null}}
          >
            ${D(`detail.cancel`,e)}
          </ha-button>
          <ha-button variant="brand" @click=${()=>void this._confirmModeSwitch()}>
            ${D(`map.mode.confirm`,e)}
          </ha-button>
        </div>
      </rs-edit-dialog>

      <rs-confirm-dialog
        .open=${this._confirm!==null}
        .heading=${this._confirm?.heading??``}
        .message=${this._confirm?.message??``}
        .confirmLabel=${this._confirm?.label??``}
        @confirm=${this._askConfirm}
        @cancel=${()=>{this._confirm=null,this._confirmAction=null}}
      ></rs-confirm-dialog>
    `}};I([w({attribute:!1})],Z.prototype,`hass`,void 0),I([w({attribute:!1})],Z.prototype,`rooms`,void 0),I([w({type:Number})],Z.prototype,`outdoorTemp`,void 0),I([w({attribute:!1})],Z.prototype,`boundaryFlow`,void 0),I([T()],Z.prototype,`_map`,void 0),I([T()],Z.prototype,`_derived`,void 0),I([T()],Z.prototype,`_orphans`,void 0),I([T()],Z.prototype,`_loading`,void 0),I([T()],Z.prototype,`_error`,void 0),I([T()],Z.prototype,`_conflict`,void 0),I([T()],Z.prototype,`_dirty`,void 0),I([T()],Z.prototype,`_floorId`,void 0),I([T()],Z.prototype,`_tool`,void 0),I([T()],Z.prototype,`_overlay`,void 0),I([T()],Z.prototype,`_targetAreaId`,void 0),I([T()],Z.prototype,`_sel`,void 0),I([T()],Z.prototype,`_edgeKind`,void 0),I([T()],Z.prototype,`_linkKind`,void 0),I([T()],Z.prototype,`_linkFrom`,void 0),I([T()],Z.prototype,`_edgeFrom`,void 0),I([T()],Z.prototype,`_placementKind`,void 0),I([T()],Z.prototype,`_pendingEntity`,void 0),I([T()],Z.prototype,`_pendingLabel`,void 0),I([T()],Z.prototype,`_pendingIcon`,void 0),I([T()],Z.prototype,`_pendingColor`,void 0),I([T()],Z.prototype,`_planTheme`,void 0),I([T()],Z.prototype,`_newAreaName`,void 0),I([T()],Z.prototype,`_newAreaHeightM`,void 0),I([T()],Z.prototype,`_existingAreaId`,void 0),I([T()],Z.prototype,`_view`,void 0),I([T()],Z.prototype,`_hover`,void 0),I([T()],Z.prototype,`_preview`,void 0),I([T()],Z.prototype,`_previewTile`,void 0),I([T()],Z.prototype,`_confirm`,void 0),I([T()],Z.prototype,`_busy`,void 0),Z=I([C(`rs-house-map`)],Z),Xe();var{I:El}=qe,Dl=e=>e,Ol=()=>document.createComment(``),kl=(e,t,n)=>{let r=e._$AA.parentNode,i=t===void 0?e._$AB:t._$AA;if(n===void 0)n=new El(r.insertBefore(Ol(),i),r.insertBefore(Ol(),i),e,e.options);else{let t=n._$AB.nextSibling,a=n._$AM,o=a!==e;if(o){let t;n._$AQ?.(e),n._$AM=e,n._$AP!==void 0&&(t=e._$AU)!==a._$AU&&n._$AP(t)}if(t!==i||o){let e=n._$AA;for(;e!==t;){let t=Dl(e).nextSibling;Dl(r).insertBefore(e,i),e=t}}}return n},Al=(e,t,n=e)=>(e._$AI(t,n),e),jl={},Ml=(e,t=jl)=>e._$AH=t,Nl=e=>e._$AH,Pl=e=>{e._$AR(),e._$AA.remove()};Xe();var Fl=(e,t,n)=>{let r=new Map;for(let i=t;i<=n;i++)r.set(e[i],i);return r},Il=Ea(class extends Da{constructor(e){if(super(e),e.type!==Ta.CHILD)throw Error(`repeat() can only be used in text expressions`)}dt(e,t,n){let r;n===void 0?n=t:t!==void 0&&(r=t);let i=[],a=[],o=0;for(let t of e)i[o]=r?r(t,o):o,a[o]=n(t,o),o++;return{values:a,keys:i}}render(e,t,n){return this.dt(e,t,n).values}update(e,[t,n,r]){let i=Nl(e),{values:a,keys:o}=this.dt(t,n,r);if(!Array.isArray(i))return this.ut=o,a;let s=this.ut??=[],c=[],l,u,d=0,f=i.length-1,p=0,m=a.length-1;for(;d<=f&&p<=m;)if(i[d]===null)d++;else if(i[f]===null)f--;else if(s[d]===o[p])c[p]=Al(i[d],a[p]),d++,p++;else if(s[f]===o[m])c[m]=Al(i[f],a[m]),f--,m--;else if(s[d]===o[m])c[m]=Al(i[d],a[m]),kl(e,c[m+1],i[d]),d++,m--;else if(s[f]===o[p])c[p]=Al(i[f],a[p]),kl(e,i[d],i[f]),f--,p++;else if(l===void 0&&(l=Fl(o,p,m),u=Fl(s,d,f)),l.has(s[d])){if(l.has(s[f])){let t=u.get(o[p]),n=t===void 0?null:i[t];if(n===null){let t=kl(e,i[d]);Al(t,a[p]),c[p]=t}else c[p]=Al(n,a[p]),kl(e,i[d],n),i[t]=null;p++}else Pl(i[f]),f--}else Pl(i[d]),d++;for(;p<=m;){let t=kl(e,c[m+1]);Al(t,a[p]),c[p++]=t}for(;d<=f;){let e=i[d++];e!==null&&Pl(e)}return this.ut=o,Ml(e,c),Fe}});S();var Ll=l`
  :host {
    display: block;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
    gap: 12px;
  }

  h2.floor {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 20px 4px 10px;
    font-size: 16px;
    font-weight: 500;
  }

  h2.floor:first-of-type {
    margin-top: 4px;
  }

  h2.floor .count {
    font-weight: 400;
    font-size: 14px;
    color: var(--secondary-text-color);
    font-variant-numeric: tabular-nums;
  }

  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 12px;
  }

  .pills > span {
    display: inline-flex;
  }

  @media (max-width: 600px) {
    .pills {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      /* the pills scroll inside the content box, the page itself never gets wider */
      max-width: 100%;
      padding-bottom: 2px;
    }

    .pills::-webkit-scrollbar {
      display: none;
    }
  }

  .placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 72px 16px;
    text-align: center;
    color: var(--secondary-text-color);
  }

  .placeholder ha-icon {
    --mdc-icon-size: 56px;
    opacity: 0.4;
  }

  .placeholder p {
    margin: 0;
    font-size: 15px;
    max-width: 400px;
    line-height: 1.5;
  }
`;S(),E(),L();var Rl=300,zl=120,Bl=4,Vl=15e3,Hl=6e3,Ul=class extends x{constructor(...e){super(...e),this.config=null,this.climateEntityCount=0,this.tempSensorCount=0,this.controlMode=`rhc`,this.climateControlActive=!0,this.preview=!1,this._pending=null,this._error=``,this._spark=null}static{this.styles=[F,Dn,l`
      :host {
        display: block;
        min-width: 0;
      }

      ha-card {
        position: relative;
        height: ${272}px;
        overflow: hidden;
        isolation: isolate;
        box-sizing: border-box;
        transition: border-color 0.15s ease;
      }

      :host(:not([preview])) ha-card:hover {
        --ha-card-border-color: var(--rs-border-strong);
      }

      .inner {
        height: 100%;
        box-sizing: border-box;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      svg.bg {
        position: absolute;
        left: 0;
        width: 100%;
        top: 88px;
        height: calc(100% - 88px - 56px);
        z-index: -1;
        pointer-events: none;
        overflow: visible;
      }

      .head {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 24px;
        flex: none;
        min-width: 0;
      }

      .ricon {
        --mdc-icon-size: 20px;
        color: var(--secondary-text-color);
        flex: none;
        display: inline-flex;
      }

      h3 {
        margin: 0;
        flex: 1;
        min-width: 0;
        font-size: 16px;
        font-weight: 500;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      a.open {
        color: inherit;
        text-decoration: none;
        outline: none;
      }

      /* the name is the link, stretched over the whole card */
      a.open::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        border-radius: var(--rs-radius);
      }

      a.open:focus-visible::after {
        box-shadow: inset 0 0 0 2px var(--primary-color);
      }

      .state {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 13px;
        color: var(--secondary-text-color);
        white-space: nowrap;
        flex: none;
        --mdc-icon-size: 17px;
        font-variant-numeric: tabular-nums;
      }

      :host([preview]) .state {
        visibility: hidden;
      }

      .state.heat {
        color: var(--rs-heat-text);
      }

      .state.cool {
        color: var(--rs-cool-text);
      }

      .temps {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        flex: none;
        min-width: 0;
      }

      .now {
        font-size: var(--rs-font-display);
        font-weight: 300;
        line-height: 1;
        letter-spacing: -1px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      .now small {
        font-size: 18px;
        color: var(--secondary-text-color);
        margin-left: 3px;
        letter-spacing: 0;
        vertical-align: top;
        position: relative;
        top: 5px;
      }

      .now.none {
        color: var(--secondary-text-color);
      }

      .hum {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        margin-top: 8px;
        font-size: 13px;
        color: var(--secondary-text-color);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        --mdc-icon-size: 16px;
      }

      .target {
        margin-left: auto;
        margin-top: 2px;
        text-align: right;
        display: flex;
        flex-direction: column;
        font-size: 12px;
        color: var(--secondary-text-color);
        min-width: 0;
      }

      .target b {
        font-size: 18px;
        font-weight: 500;
        color: var(--primary-text-color);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }

      .grow {
        flex: 1;
        min-height: 0;
      }

      .slot {
        position: relative;
        z-index: 1;
        height: 28px;
        flex: none;
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        overflow: hidden;
        /* tap targets of the chips may reach outside the row */
        overflow: clip;
        overflow-clip-margin: 10px;
      }

      .calm {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
        font-size: 12px;
        color: var(--secondary-text-color);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        --mdc-icon-size: 15px;
        font-variant-numeric: tabular-nums;
      }

      .calm ha-icon {
        flex: none;
        display: inline-flex;
      }

      .calm span {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .bottom {
        position: relative;
        z-index: 1;
        flex: none;
        height: 40px;
      }

      @media (pointer: coarse) {
        .bottom {
          height: 44px;
        }
      }

      .ctlrow {
        height: 100%;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 8px;
        /* plain text, not a filled bar: it must not look like the quick choice it replaces */
        padding: 0 4px;
        font-size: 13px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 18px;
        min-width: 0;
      }

      .ctlrow span {
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ctlrow ha-icon {
        flex: none;
        display: inline-flex;
      }

      button.setup {
        flex: none;
        height: 32px;
        padding: 0 14px;
        border-radius: 16px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color, transparent);
        color: var(--primary-color);
        font: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        position: relative;
        z-index: 1;
      }

      button.setup:hover {
        background: var(--rs-fill-primary);
      }

      button.setup:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }

      @media (pointer: coarse) {
        button.setup {
          height: 40px;
        }
      }

      .emptybody {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        text-align: center;
      }

      .emptychip {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 1.5px dashed var(--disabled-text-color, var(--secondary-text-color));
        color: var(--disabled-text-color, var(--secondary-text-color));
        display: grid;
        place-items: center;
        --mdc-icon-size: 24px;
      }

      .emptytitle {
        font-weight: 500;
      }

      .emptysub {
        font-size: 13px;
        color: var(--secondary-text-color);
        margin-top: 2px;
      }
    `]}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._errorTimer)}willUpdate(e){e.has(`config`)&&this._pending&&(yn(this.config?.live)===this._pending.value||Date.now()-this._pending.since>Vl)&&(this._pending=null)}get _lang(){return this.hass.language}_kind(){return zt(this.config,this.climateEntityCount)}render(){if(!this.hass||!this.area)return b;let e=this._kind(),t=this.config?.display_name||this.area.name,n=this.area.icon||`mdi:texture-box`;if(e===`unconfigured`||e===`empty`)return v`<ha-card ?inert=${this.preview}>
        <div class="inner">
          <div class="head">
            <ha-icon class="ricon" .icon=${n}></ha-icon>
            <h3>${this._link(t)}</h3>
          </div>
          ${this._renderEmpty(e)}
        </div>
      </ha-card>`;let r=this.config?.live,i=e===`controlled`&&Bt(this.config,this.climateControlActive),a=e===`controlled`?Ht(this.config,this.climateControlActive):null,o=i&&r?.mode===`heating`&&!r.window_open?`var(--rs-heat)`:i&&r?.mode===`cooling`&&!r.window_open?`var(--rs-cool)`:`var(--secondary-text-color)`;return v`<ha-card ?inert=${this.preview} style="--c: ${o}">
      ${this._renderCurve(o!==`var(--secondary-text-color)`)}
      <div class="inner">
        <div class="head">
          <ha-icon class="ricon" .icon=${n}></ha-icon>
          <h3>${this._link(t)}</h3>
          ${a?v`<span class="state ${a.tone}">
                  <ha-icon .icon=${a.icon}></ha-icon>${D(a.key,this._lang)}${a.power==null?``:` · ${A(a.power)}`}
                </span>`:e===`outdoor`?v`<span class="state">
                    <ha-icon icon="mdi:tree"></ha-icon>${D(`card.outdoor`,this._lang)}
                  </span>`:b}
        </div>
        ${this._renderTemps(e)}
        <div class="grow"></div>
        ${this._renderSlot(e)}
        <div class="bottom">${this._renderBottom(e,i)}</div>
      </div>
      <div class="sr-only" aria-live="polite">${this._error}</div>
    </ha-card>`}_link(e){return this.preview?v`<span>${e}</span>`:v`<a
      class="open"
      href="/thermalaccountant/room/${encodeURIComponent(this.area.area_id)}"
      @click=${this._onOpen}
      >${e}</a
    >`}_renderCurve(e){let t=this.config?.live?.recent_temps;t!==this._sparkFor&&(this._sparkFor=t,this._spark=un(t,{width:Rl,height:zl,padK:1.2}));let n=this._spark;return n?v`<svg
      class="bg"
      viewBox="0 0 ${Rl} ${zl}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${y`<defs>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--c)" stop-opacity=${e?.2:.12}></stop>
          <stop offset="1" stop-color="var(--c)" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path d=${n.area} fill="url(#fade)"></path>
      ${n.target?y`<path d=${n.target} fill="none" stroke="var(--secondary-text-color)" stroke-width="1"
              stroke-dasharray="3 3" opacity="0.45" vector-effect="non-scaling-stroke"></path>`:b}
      <path d=${n.line} fill="none" stroke="var(--c)" stroke-width="1.5" stroke-opacity="0.55"
        stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>`}
    </svg>`:b}_renderTemps(e){let t=this.config?.live,n=j(this.hass),r=tn(t),i=t?.current_humidity;return v`<div class="temps">
      ${r==null?v`<span class="now none">--</span>`:v`<span class="now"
              >${P(r,this.hass)}<small>${n}</small></span
            >`}
      ${i==null?b:v`<span
              class="hum"
              aria-label=${D(`card.humidity`,this._lang,{value:A(i)})}
              ><ha-icon icon="mdi:water-percent" aria-hidden="true"></ha-icon>${A(i)}</span
            >`}
      ${e===`controlled`?this._renderTarget(t):b}
    </div>`}_renderTarget(e){if(e.target_temp==null&&e.heat_target==null)return b;let t=this.config?.climate_mode??`auto`,n=j(this.hass),r=e=>P(e,this.hass,0,1),i=t===`auto`&&e.heat_target!=null&&e.cool_target!=null&&e.heat_target!==e.cool_target?`${r(e.heat_target)}–${r(e.cool_target)}\u00a0${n}`:`${r(e.target_temp??e.heat_target)}\u00a0${n}`;return v`<span class="target">
      <span>${D(`card.target`,this._lang)}</span><b>${i}</b>
    </span>`}_hints(e){return Gt(this.config,e,{climateControlActive:this.climateControlActive,controlMode:this.controlMode,language:this._lang,displayDelta:e=>N(e,this.hass),formatTemp:e=>P(e,this.hass,0,1),unit:j(this.hass)}).filter(e=>e.id!==`not_controlled`)}_renderSlot(e){let t=this._lang,n=this._hints(e).map(e=>({icon:e.icon,text:Yt(e,t),variant:e.severity===`info`?`default`:e.severity}));if(this._error&&n.unshift({icon:`mdi:alert-circle-outline`,text:this._error,variant:`error`}),!n.length)return v`<div class="slot">${this._renderCalm(e)}</div>`;let[r,...i]=n,a=i.length>Bl?i.slice(0,3):i,o=i.slice(a.length);return v`<div class="slot">
      <rs-hint-chip
        .icon=${r.icon}
        .text=${r.text}
        .variant=${r.variant}
      ></rs-hint-chip>
      ${a.map(e=>v`<rs-hint-chip
            icon-only
            .icon=${e.icon}
            .text=${e.text}
            .variant=${e.variant}
          ></rs-hint-chip>`)}
      ${o.length?v`<rs-hint-chip
              icon-only
              .short=${`+${o.length}`}
              .text=${o.map(e=>e.text).join(` · `)}
            ></rs-hint-chip>`:b}
    </div>`}_renderCalm(e){let t=this._lang;if(e===`outdoor`||e===`sensor`){let e=this._range();return e?v`<span class="calm"
            ><ha-icon icon="mdi:arrow-expand-vertical"></ha-icon
            ><span>${D(`card.range_recent`,t,e)}</span></span
          >`:b}return Vt(this.config,this.controlMode)===`active`?v`<span class="calm"
        ><ha-icon icon="mdi:brain"></ha-icon><span>${D(`card.rhc_active`,t)}</span></span
      >`:b}_range(){let e=(this.config?.live?.recent_temps??[]).map(e=>e[1]).filter(e=>e!=null&&Number.isFinite(e));if(e.length<2)return null;let t=j(this.hass);return{min:P(Math.min(...e),this.hass),max:`${P(Math.max(...e),this.hass)}\u00a0${t}`}}_renderBottom(e,t){let n=this._lang;return e===`waiting`?this._ctlRow(`mdi:timer-sand`,D(`card.waiting`,n)):e===`outdoor`?this._ctlRow(`mdi:eye-outline`,D(`card.measure_only`,n)):e===`sensor`?this._ctlRow(`mdi:eye-outline`,D(`card.measure_only`,n),this.climateEntityCount>0?this._setupButton():b):t?v`<rs-segmented
      .label=${D(`card.quick_label`,n,{name:this.config?.display_name||this.area.name})}
      .options=${bn(this.config,n)}
      .value=${this._pending?this._pending.value:yn(this.config?.live)}
      @value-changed=${this._onQuick}
    ></rs-segmented>`:this._ctlRow(`mdi:power-off`,D(this.climateControlActive?`card.control_off_room`:`card.control_off_global`,n))}_ctlRow(e,t,n=b){return v`<div class="ctlrow">
      <ha-icon .icon=${e} aria-hidden="true"></ha-icon><span>${t}</span>${n}
    </div>`}_setupButton(){return v`<button type="button" class="setup" @click=${this._onOpen}>
      ${D(`card.set_up`,this._lang)}
    </button>`}_renderEmpty(e){let t=this._lang;if(e===`empty`)return v`<div class="emptybody">
        <span class="emptychip" aria-hidden="true"><ha-icon icon="mdi:help"></ha-icon></span>
        <div>
          <div class="emptytitle">${D(`card.no_climate`,t)}</div>
          <div class="emptysub">${D(`card.no_climate_hint`,t)}</div>
        </div>
      </div>`;let n=this.climateEntityCount,r=this.tempSensorCount,i=`${n} ${D(n===1?`card.climate_device`:`card.climate_devices`,t)}`+(r>0?` · ${r} ${D(r===1?`card.temp_sensor`:`card.temp_sensors`,t)}`:``);return v`<div class="emptybody">
      <span class="emptychip" aria-hidden="true"><ha-icon icon="mdi:plus"></ha-icon></span>
      <div>
        <div class="emptytitle">${D(`card.not_set_up`,t)}</div>
        <div class="emptysub">${i}</div>
      </div>
      ${this._setupButton()}
    </div>`}_onOpen(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),e.stopPropagation(),this.dispatchEvent(new CustomEvent(`area-selected`,{detail:{areaId:this.area.area_id},bubbles:!0,composed:!0})))}async _onQuick(e){e.stopPropagation();let t=e.detail.value,n=this.config;if(n){this._pending={value:t,since:Date.now()},this._setError(``);try{await this.hass.callWS(xn(n,t)),this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}catch(e){this._pending=null;let n=t===`schedule`?`override.error_clear`:`override.error_set`;this._setError(B(e,D(n,this._lang),this._lang))}}}_setError(e){clearTimeout(this._errorTimer),this._error=e,e&&(this._errorTimer=setTimeout(()=>{this._error=``},Hl))}};I([w({attribute:!1})],Ul.prototype,`hass`,void 0),I([w({attribute:!1})],Ul.prototype,`area`,void 0),I([w({attribute:!1})],Ul.prototype,`config`,void 0),I([w({type:Number})],Ul.prototype,`climateEntityCount`,void 0),I([w({type:Number})],Ul.prototype,`tempSensorCount`,void 0),I([w({type:String})],Ul.prototype,`controlMode`,void 0),I([w({type:Boolean})],Ul.prototype,`climateControlActive`,void 0),I([w({type:Boolean,reflect:!0})],Ul.prototype,`preview`,void 0),I([T()],Ul.prototype,`_pending`,void 0),I([T()],Ul.prototype,`_error`,void 0),Ul=I([C(`rs-room-card`)],Ul),S(),E(),L();var Wl=class extends x{constructor(...e){super(...e),this.savings=null}static{this.styles=[F,l`
      :host {
        display: block;
      }

      .hero {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        max-width: 780px;
        margin: 0 auto 16px;
        padding: 20px 24px;
        box-sizing: border-box;
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius);
        background: linear-gradient(
          135deg,
          color-mix(in srgb, var(--rs-ok) 10%, var(--rs-surface)),
          var(--rs-surface)
        );
        text-align: center;
      }

      .icon {
        flex: none;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--rs-ok) 18%, transparent);
        color: var(--rs-ok-text);
      }

      .icon ha-icon {
        --mdc-icon-size: 28px;
      }

      .copy {
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
      }

      .lead {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        gap: 6px;
        margin: 0;
        font-size: var(--rs-font-lg);
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .lead strong {
        font-size: var(--rs-font-xl);
        font-weight: 600;
        color: var(--rs-ok-text);
        font-variant-numeric: tabular-nums;
      }

      .projection {
        margin: 0;
        font-size: var(--rs-font-md);
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .projection strong {
        font-weight: 600;
        color: var(--rs-ok-text);
        font-variant-numeric: tabular-nums;
      }

      .pending,
      .compare {
        margin: 0;
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }

      @media (max-width: 600px) {
        .hero {
          flex-direction: column;
          gap: 10px;
          padding: 16px;
        }

        .lead {
          font-size: var(--rs-font-md);
        }
      }
    `]}render(){let e=this.savings;if(!e)return b;let t=this.hass.language,n=e.lifetime_saved,r=n<-.005,i=e.projected_year,a=i!=null&&i<-.005,o=r?v`${D(`savings.cost_more_before`,t)}
          <strong>${this._money(Math.abs(n))}</strong>
          ${D(`savings.cost_more_after`,t)}`:v`${D(`savings.saved_before`,t)}
          <strong>${this._money(n)}</strong>
          ${D(`savings.saved_after`,t)}`,s=i==null?v`<p class="pending">
            ${e.tracked_days>0?D(`savings.projection_pending`,t):D(`savings.starting`,t)}
          </p>`:a?v`<p class="projection">
              ${D(`savings.next_year_cost_more_before`,t)}
              <strong>${this._money(Math.abs(i))}</strong>
              ${D(`savings.next_year_cost_more_after`,t)}
            </p>`:v`<p class="projection">
              ${D(`savings.next_year_before`,t)}
              <strong>${this._money(i)}</strong>
              ${D(`savings.next_year_after`,t)}
            </p>`;return v`<section class="hero" aria-label=${D(`savings.label`,t)}>
      <div class="icon" aria-hidden="true"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon></div>
      <div class="copy">
        <p class="lead">
          <span>${o}</span>
          <rs-info-icon
            .text=${D(`savings.info`,t)}
            .label=${D(`common.learn_more`,t)}
          ></rs-info-icon>
        </p>
        ${s}
        <p class="compare">
          ${D(`savings.compare`,t,{actual:this._money(e.lifetime_actual),baseline:this._money(e.lifetime_baseline)})}
        </p>
      </div>
    </section>`}_money(e){let t=(this.savings?.currency||this.hass.config.currency||`USD`).toUpperCase(),n=Math.abs(e)>=1e3?0:2;try{return new Intl.NumberFormat(O,{style:`currency`,currency:t,currencyDisplay:`narrowSymbol`,minimumFractionDigits:n,maximumFractionDigits:n}).format(e)}catch{return`$${k(e,n,n)}`}}};I([w({attribute:!1})],Wl.prototype,`hass`,void 0),I([w({attribute:!1})],Wl.prototype,`savings`,void 0),Wl=I([C(`rs-savings-hero`)],Wl),S(),E(),L();var Gl=class extends x{constructor(...e){super(...e),this.icon=``,this.tone=`default`}static{this.styles=[F,l`
      :host {
        display: inline-flex;
        flex: none;
        --pill-icon: var(--secondary-text-color);
      }

      :host([tone="heat"]) {
        --pill-icon: var(--rs-heat);
      }
      :host([tone="cool"]) {
        --pill-icon: var(--rs-cool);
      }
      :host([tone="warn"]) {
        --pill-icon: var(--rs-warn);
      }
      :host([tone="error"]) {
        --pill-icon: var(--rs-err);
      }
      :host([tone="ok"]) {
        --pill-icon: var(--rs-ok);
      }

      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 32px;
        box-sizing: border-box;
        padding: 0 12px 0 8px;
        border-radius: 16px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color, var(--primary-background-color));
        color: var(--primary-text-color);
        font-size: 13px;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        --mdc-icon-size: 18px;
      }

      ha-icon {
        color: var(--pill-icon);
        display: inline-flex;
      }

      ::slotted(b) {
        font-weight: 500;
      }
    `]}render(){return v`<span class="pill"
      ><ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon><slot></slot
    ></span>`}};I([w({type:String})],Gl.prototype,`icon`,void 0),I([w({type:String,reflect:!0})],Gl.prototype,`tone`,void 0),Gl=I([C(`rs-pill`)],Gl),S(),E(),L();var Kl={cheap:`settings.price_level_cheap`,normal:`settings.price_level_normal`,expensive:`settings.price_level_expensive`},ql=class extends x{constructor(...e){super(...e),this.infos=[],this.hiddenRooms=[],this.groupByFloor=!1,this.controlMode=`rhc`,this.climateControlActive=!0,this.savings=null}static{this.styles=[F,Ll]}render(){let e=this.hass.language;if(this.infos.length===0)return v`${this._renderSavings()}
        <div class="placeholder">
          <ha-icon icon="mdi:home"></ha-icon>
          <p>${D(`panel.no_areas`,e)}<br />${D(`panel.no_areas_hint`,e)}</p>
        </div>`;let t=new Set(this.hiddenRooms),n=this.infos.filter(e=>!t.has(e.area.area_id));if(n.length===0)return v`${this._renderSavings()}${this._renderPills(n)}
        <div class="placeholder">
          <ha-icon icon="mdi:eye-off-outline"></ha-icon>
          <p>${D(`panel.all_hidden`,e)}</p>
          <ha-button @click=${this._requestEdit}>${D(`panel.edit_rooms`,e)}</ha-button>
        </div>`;let r=ro(n,this.hass,this.groupByFloor);return v`
      ${this._renderSavings()} ${this._renderPills(n)}
      ${r.map(e=>v`
          ${e.name?v`<h2 class="floor">${e.name} <span class="count">${e.items.length}</span></h2>`:b}
          <div class="grid">
            ${Il(e.items,e=>e.area.area_id,e=>v`<rs-room-card
                  .hass=${this.hass}
                  .area=${e.area}
                  .config=${e.config}
                  .climateEntityCount=${e.climateEntityCount}
                  .tempSensorCount=${e.tempSensorCount}
                  .controlMode=${this.controlMode}
                  .climateControlActive=${this.climateControlActive}
                ></rs-room-card>`)}
          </div>
        `)}
    `}_renderSavings(){return v`<rs-savings-hero .hass=${this.hass} .savings=${this.savings}></rs-savings-hero>`}_renderPills(e){let t=this.hass.language,n=this.summary,r=e.filter(e=>Rt(e.config)&&!e.config?.is_outdoor),i=e.filter(e=>e.config?.live?.mode===`heating`).length,a=e.filter(e=>e.config?.live?.mode===`cooling`).length,o=e.filter(e=>e.config?.live?.mold_risk_level===`warning`||e.config?.live?.mold_risk_level===`critical`).length,s=n.touLevel,c=n.vacationActive&&n.vacationUntil&&n.vacationUntil<3250368e4?new Intl.DateTimeFormat(O,{day:`numeric`,month:`short`}).format(new Date(n.vacationUntil*1e3)):null,l=[r.length?v`<rs-pill icon="mdi:home-thermometer-outline"
            >${D(`panel.pill.rooms`,t)} <b>${r.length}</b></rs-pill
          >`:b,r.length?v`<rs-pill icon="mdi:fire" .tone=${i?`heat`:`default`}
            >${D(`panel.pill.heating`,t)} <b>${i}</b></rs-pill
          >`:b,a?v`<rs-pill icon="mdi:snowflake" tone="cool"
            >${D(`panel.pill.cooling`,t)} <b>${a}</b></rs-pill
          >`:b,n.outdoorTemp==null?b:v`<rs-pill icon="mdi:thermometer"
            >${D(`panel.pill.outdoor`,t)}
            <b
              >${P(n.outdoorTemp,this.hass)}&nbsp;${j(this.hass)}</b
            ></rs-pill
          >`,s?v`<rs-pill
            icon="mdi:cash-clock"
            .tone=${s===`cheap`?`ok`:s===`expensive`?`warn`:`default`}
            >${D(`panel.pill.price`,t)}
            <b>${D(Kl[s],t)}</b></rs-pill
          >`:b,n.vacationActive?v`<rs-pill icon="mdi:airplane" tone="ok"
            >${c?D(`panel.pill.vacation_until`,t,{date:c}):D(`panel.stat.vacation`,t)}</rs-pill
          >`:b,n.presenceEnabled&&!n.anyoneHome?v`<rs-pill icon="mdi:home-export-outline">${D(`panel.pill.away`,t)}</rs-pill>`:b,o?v`<rs-pill icon="mdi:water-alert" tone="warn"
            ><b>${o}</b> ${D(`panel.pill.mold`,t)}</rs-pill
          >`:b].filter(e=>e!==b);return l.length?v`<div class="pills" role="list" aria-label=${D(`panel.pill.label`,t)}>
      ${l.map(e=>v`<span role="listitem">${e}</span>`)}
    </div>`:b}_requestEdit(){this.dispatchEvent(new CustomEvent(`edit-requested`,{bubbles:!0,composed:!0}))}};I([w({attribute:!1})],ql.prototype,`hass`,void 0),I([w({attribute:!1})],ql.prototype,`infos`,void 0),I([w({attribute:!1})],ql.prototype,`hiddenRooms`,void 0),I([w({type:Boolean})],ql.prototype,`groupByFloor`,void 0),I([w({type:String})],ql.prototype,`controlMode`,void 0),I([w({type:Boolean})],ql.prototype,`climateControlActive`,void 0),I([w({attribute:!1})],ql.prototype,`summary`,void 0),I([w({attribute:!1})],ql.prototype,`savings`,void 0),ql=I([C(`rs-dashboard`)],ql);var Jl=5,Yl=80,Xl=18,Zl=160,Ql=`button, a, input, select, textarea, rs-menu, rs-icon-button, [data-no-drag]`,$l=class{constructor(e,t){this.dragging=null,this.announcement=``,this._pending=null,this._active=null,this._preview=null,this._x=0,this._y=0,this._raf=0,this._scroller=null,this._rects=new Map,this._rectsScroll=0,this._flipBefore=null,this._refocusId=null,this._onPointerDown=e=>{if(e.button!==0||!e.isPrimary||this._active)return;let t=e.composedPath(),n=null;for(let e of t)if(e instanceof HTMLElement){if(e.hasAttribute(`data-drag-handle`)){n=e;break}if(e.matches(Ql))return}if(!n||n.getAttribute(`data-drag-handle`)===`mouse`&&e.pointerType!==`mouse`)return;let r=n.closest(`[data-drag-id]`);r&&(this._pending={id:r.dataset.dragId,group:r.dataset.dragGroup??``,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,item:r},e.pointerType===`mouse`&&e.preventDefault(),window.addEventListener(`pointermove`,this._onPointerMove,!0),window.addEventListener(`pointerup`,this._onPointerUp,!0),window.addEventListener(`pointercancel`,this._onPointerCancel,!0),window.addEventListener(`keydown`,this._onDragKey,!0))},this._onPointerMove=e=>{let t=this._pending;if(!t||e.pointerId!==t.pointerId)return;if(this._x=e.clientX,this._y=e.clientY,!this._active){if(Math.hypot(e.clientX-t.startX,e.clientY-t.startY)<Jl)return;this._start(t)}e.preventDefault();let n=this._root().querySelector(`[data-drag-ghost]`);n&&this._placeGhost(n),this._hitTest()},this._onPointerUp=e=>{if(!this._pending||e.pointerId!==this._pending.pointerId)return;let t=this._active;if(this._endListeners(),this._pending=null,!t)return;let n=e=>{e.stopPropagation(),e.preventDefault()};window.addEventListener(`click`,n,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener(`click`,n,!0),0),this._finish(!0)},this._onPointerCancel=e=>{this._pending&&e.pointerId===this._pending.pointerId&&this.cancel()},this._onDragKey=e=>{e.key===`Escape`&&this._active&&(e.preventDefault(),e.stopPropagation(),this.cancel())},this._autoScroll=()=>{if(!this._active)return;let e=this._scroller&&this._scroller!==document.scrollingElement?this._scroller.getBoundingClientRect():{top:0,bottom:window.innerHeight},t=0;if(this._y<e.top+Yl?t=-((e.top+Yl-this._y)/Yl):this._y>e.bottom-Yl&&(t=(this._y-(e.bottom-Yl))/Yl),t){let e=Math.round(Math.max(-1,Math.min(1,t))*Xl),n=this._scroller??document.scrollingElement;n&&(n.scrollTop+=e),this._hitTest()}this._raf=requestAnimationFrame(this._autoScroll)},this._onKeyDown=e=>{if(this._active)return;let t=e.composedPath()[0];if(!t?.hasAttribute?.(`data-drag-key`))return;let n=e.key===`ArrowUp`||e.key===`ArrowLeft`?-1:+(e.key===`ArrowDown`||e.key===`ArrowRight`);if(!n)return;let r=t.closest(`[data-drag-id]`);if(!r)return;e.preventDefault();let i=r.dataset.dragId;this.moveBy(r.dataset.dragGroup??``,i,n)&&(this._refocusId=i)},this._host=e,this._opts=t,e.addController(this)}hostConnected(){this._host.addEventListener(`pointerdown`,this._onPointerDown),this._host.addEventListener(`keydown`,this._onKeyDown)}hostDisconnected(){this._host.removeEventListener(`pointerdown`,this._onPointerDown),this._host.removeEventListener(`keydown`,this._onKeyDown),this._endListeners(),this._pending=null,this._active=null,this.dragging=null,this._preview=null}order(e,t){if(!this._active||this._active.group!==e||!this._preview)return t;let n=new Set(t),r=this._preview.filter(e=>n.has(e));return[...r,...t.filter(e=>!r.includes(e))]}isPlaceholder(e){return this.dragging?.id===e}moveBy(e,t,n){let r=this._opts.groupIds(e),i=r.indexOf(t),a=i+n;if(i===-1||a<0||a>=r.length)return!1;let o=[...r];return o.splice(i,1),o.splice(a,0,t),this.animateNextUpdate(),this._opts.onReorder(e,o,t),this._announce(t,a+1,o.length),!0}animateNextUpdate(){this._flipBefore=this._measure()}hostUpdated(){let e=this._root().querySelector(`[data-drag-ghost]`);if(e&&this._active&&this._placeGhost(e),this._active&&this._cacheRects(),this._flipBefore){let e=this._flipBefore;this._flipBefore=null,this._animateFrom(e)}if(this._refocusId){let e=this._refocusId;this._refocusId=null,this._item(e)?.querySelector(`[data-drag-key]`)?.focus(),this._item(e)?.matches(`[data-drag-key]`)&&this._item(e)?.focus()}}cancel(){this._endListeners(),this._pending=null,this._active&&this._finish(!1)}_start(e){let t=e.item.getBoundingClientRect(),n=this._opts.groupIds(e.group);this._active={id:e.id,group:e.group,original:n,offsetX:e.startX-t.left,offsetY:e.startY-t.top,width:t.width,height:t.height},this._preview=[...n],this.dragging={id:e.id,group:e.group,width:t.width,height:t.height},this._scroller=eu(this._host),this._host.requestUpdate(),this._raf=requestAnimationFrame(this._autoScroll)}_finish(e){let t=this._active,n=this._preview??t.original;cancelAnimationFrame(this._raf),this.animateNextUpdate(),this._active=null,this._preview=null,this.dragging=null;let r=n.join(`
`)!==t.original.join(`
`);e&&r&&(this._opts.onReorder(t.group,n,t.id),this._announce(t.id,n.indexOf(t.id)+1,n.length)),this._host.requestUpdate()}_hitTest(){let e=this._active;if(!e||!this._preview)return;let t=this._scrollTop()-this._rectsScroll,n=null;for(let[e,r]of this._rects){let i=r.top-t;if(this._x>=r.left&&this._x<=r.right&&this._y>=i&&this._y<=i+r.height){n=e;break}}if(!n||n===e.id)return;let r=this._preview.indexOf(e.id),i=this._preview.indexOf(n);if(r===-1||i===-1)return;let a=[...this._preview];a.splice(r,1),a.splice(i,0,e.id),this.animateNextUpdate(),this._preview=a,this._host.requestUpdate()}_endListeners(){window.removeEventListener(`pointermove`,this._onPointerMove,!0),window.removeEventListener(`pointerup`,this._onPointerUp,!0),window.removeEventListener(`pointercancel`,this._onPointerCancel,!0),window.removeEventListener(`keydown`,this._onDragKey,!0),cancelAnimationFrame(this._raf)}_root(){return this._host.renderRoot??this._host}_item(e){return this._root().querySelector(`[data-drag-id="${CSS.escape(e)}"]`)}_measure(){let e=new Map;for(let t of this._root().querySelectorAll(`[data-drag-id]`))t.closest(`[data-drag-ghost]`)||e.set(t.dataset.dragId,t.getBoundingClientRect());return e}_cacheRects(){let e=this._active;if(this._rects.clear(),e){for(let t of this._root().querySelectorAll(`[data-drag-id]`))t.closest(`[data-drag-ghost]`)||(t.dataset.dragGroup??``)!==e.group||this._rects.set(t.dataset.dragId,t.getBoundingClientRect());this._rectsScroll=this._scrollTop()}}_scrollTop(){return(this._scroller??document.scrollingElement)?.scrollTop??0}_placeGhost(e){let t=this._active;e.style.width=`${t.width}px`,e.style.height=`${t.height}px`,e.style.transform=`translate(${Math.round(this._x-t.offsetX)}px, ${Math.round(this._y-t.offsetY)}px)`}_animateFrom(e){if(!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches)for(let t of this._root().querySelectorAll(`[data-drag-id]`)){if(t.closest(`[data-drag-ghost]`))continue;let n=t.dataset.dragId;if(this.dragging?.id===n)continue;let r=e.get(n);if(!r)continue;let i=t.getBoundingClientRect(),a=r.left-i.left,o=r.top-i.top;Math.abs(a)<1&&Math.abs(o)<1||t.animate([{transform:`translate(${a}px, ${o}px)`},{transform:`none`}],{duration:Zl,easing:`ease-out`})}}_announce(e,t,n){this.announcement=this._opts.announce(e,t,n),this._host.requestUpdate()}};function eu(e){let t=e;for(;t;){if(t instanceof Element){let e=getComputedStyle(t);if(/(auto|scroll|overlay)/.test(e.overflowY)&&t.scrollHeight>t.clientHeight)return t}t=t.parentNode??(t instanceof ShadowRoot?t.host:null)}return document.scrollingElement}S(),E(),L();var tu=`(max-width: 599px)`,nu=`__none__`,ru=e=>e===null?nu:e,iu=class extends x{constructor(...e){super(...e),this.infos=[],this.hiddenRooms=[],this.groupByFloor=!1,this.controlMode=`rhc`,this.climateControlActive=!0,this._narrow=window.matchMedia(tu).matches,this._mq=window.matchMedia(tu),this._groups=[],this._drag=new $l(this,{groupIds:e=>this._groups.find(t=>ru(t.key)===e)?.items.map(e=>e.area.area_id)??[],onReorder:(e,t)=>{let n=e===nu?null:e;this._fire(`room-order-changed`,{order:io(this._groups,n,t)})},announce:(e,t,n)=>D(`panel.edit.moved`,this.hass.language,{name:this._name(e),position:t,total:n})}),this._onMq=()=>{this._drag.cancel(),this._narrow=this._mq.matches}}static{this.styles=[F,Dn,Ll,l`
      .intro {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        padding: 12px 16px;
        margin-bottom: 12px;
      }

      .intro > ha-icon {
        --mdc-icon-size: 26px;
        color: var(--primary-color);
        flex: none;
      }

      .intro .txt {
        flex: 1;
        min-width: min(220px, 100%);
        font-size: 13px;
        color: var(--secondary-text-color);
        line-height: 1.45;
      }

      .intro rs-list-row {
        flex: 0 1 auto;
        min-width: min(260px, 100%);
        --rs-list-row-padding: 0;
      }

      /* ----- WYSIWYG (>= 600 px) ----- */
      .editwrap {
        position: relative;
        border-radius: var(--rs-radius);
        user-select: none;
        -webkit-user-select: none;
        min-width: 0;
      }

      .editwrap rs-room-card {
        pointer-events: none;
      }

      .editwrap.hiddenroom rs-room-card {
        opacity: 0.35;
      }

      .eover {
        position: absolute;
        inset: 0;
        border-radius: var(--rs-radius);
        border: 2px dashed color-mix(in srgb, var(--primary-color) 55%, transparent);
        background: color-mix(in srgb, var(--card-background-color, transparent) 18%, transparent);
        cursor: grab;
        box-sizing: border-box;
      }

      .eover:hover {
        background: color-mix(in srgb, var(--primary-color) 5%, transparent);
      }

      .grab {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 88px;
        height: 32px;
        display: grid;
        place-items: center;
        border: none;
        background: none;
        padding: 0;
        cursor: grab;
        touch-action: none;
        border-radius: 8px;
      }

      .grab::before {
        content: "";
        width: 40px;
        height: 5px;
        border-radius: 3px;
        background: var(--secondary-text-color);
        opacity: 0.6;
      }

      @media (pointer: coarse) {
        .grab {
          height: var(--rs-touch);
          width: 120px;
        }
      }

      .grab:focus-visible,
      .handle:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
      }

      .ectl {
        position: absolute;
        top: 8px;
        right: 8px;
        display: flex;
        gap: 6px;
        --rs-icon-button-background: var(--card-background-color);
      }

      .ectl rs-icon-button,
      .ectl rs-menu {
        border-radius: 50%;
        box-shadow:
          0 0 0 1px var(--divider-color),
          0 1px 3px rgb(0 0 0 / 14%);
        background: var(--card-background-color);
      }

      .hidtag {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 32px;
        padding: 0 14px;
        border-radius: 16px;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        font-size: 13px;
        font-weight: 500;
        white-space: nowrap;
        --mdc-icon-size: 18px;
        pointer-events: none;
      }

      .placeholder-slot {
        border: 2px dashed var(--primary-color);
        background: var(--rs-fill-primary);
      }

      .placeholder-slot > * {
        visibility: hidden;
      }

      /* ----- compact tiles (< 600 px) ----- */
      .egrid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }

      .etile {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 68px;
        padding: 0 4px 0 2px;
        box-sizing: border-box;
        background: var(--card-background-color);
        border: 1px solid var(--divider-color);
        border-radius: var(--rs-radius);
        user-select: none;
        -webkit-user-select: none;
        min-width: 0;
      }

      .handle {
        width: 40px;
        height: 56px;
        flex: none;
        display: grid;
        place-items: center;
        border: none;
        background: none;
        padding: 0;
        border-radius: 8px;
        color: var(--secondary-text-color);
        cursor: grab;
        touch-action: none;
        --mdc-icon-size: 22px;
      }

      .handle:hover {
        background: var(--rs-fill);
        color: var(--primary-text-color);
      }

      .echip {
        width: 36px;
        height: 36px;
        flex: none;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: var(--rs-fill-strong);
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
      }

      .echip.heat {
        background: color-mix(in srgb, var(--rs-heat) 16%, transparent);
        color: var(--rs-heat);
      }

      .echip.cool {
        background: color-mix(in srgb, var(--rs-cool) 16%, transparent);
        color: var(--rs-cool);
      }

      .etile .txt {
        flex: 1;
        min-width: 0;
      }

      .etile .name,
      .etile .sec {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .etile .name {
        font-weight: 500;
      }

      .etile .sec {
        font-size: 12px;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .etile.hiddenroom .echip,
      .etile.hiddenroom .txt {
        opacity: 0.45;
      }

      /* ----- dragging ----- */
      .ghost {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 50;
        pointer-events: none;
        cursor: grabbing;
        border-radius: var(--rs-radius);
        box-shadow: var(--rs-shadow-lift);
      }

      .ghost .eover {
        border-style: solid;
        border-color: var(--primary-color);
      }

      .ghost .etile {
        border-color: var(--primary-color);
        height: 100%;
      }

      .edit-foot {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        margin: 16px 4px 0;
        font-size: 12px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 16px;
      }

      .edit-foot ha-icon {
        flex: none;
      }
    `]}connectedCallback(){super.connectedCallback(),this._mq.addEventListener(`change`,this._onMq),this._narrow=this._mq.matches}disconnectedCallback(){super.disconnectedCallback(),this._mq.removeEventListener(`change`,this._onMq)}willUpdate(){this._groups=ro(this.infos,this.hass,this.groupByFloor)}render(){let e=this.hass.language,t=this.infos.filter(e=>this.hiddenRooms.includes(e.area.area_id)).length,n=this._drag.dragging,r=n?this.infos.find(e=>e.area.area_id===n.id):null;return v`
      <ha-card class="intro">
        <ha-icon icon="mdi:gesture-tap-hold" aria-hidden="true"></ha-icon>
        <div class="txt">
          ${D(this._narrow?`panel.edit.intro_narrow`:`panel.edit.intro_wide`,e)}
          ${t?D(`panel.edit.hidden_count`,e,{count:t}):b}
        </div>
        ${no(this.hass)?v`<rs-list-row
                switch
                wrap
                .heading=${D(`settings.group_by_floor`,e)}
                .checked=${this.groupByFloor}
                @toggle-changed=${e=>this._fire(`group-by-floor-changed`,{value:e.detail})}
              ></rs-list-row>`:b}
      </ha-card>
      ${this._groups.map(e=>{let t=ru(e.key),n=new Map(e.items.map(e=>[e.area.area_id,e])),r=this._drag.order(t,e.items.map(e=>e.area.area_id)).map(e=>n.get(e)).filter(Boolean);return v`
          ${e.name?v`<h2 class="floor">${e.name} <span class="count">${e.items.length}</span></h2>`:b}
          <div class=${this._narrow?`egrid`:`grid`}>
            ${Il(r,e=>e.area.area_id,(e,n)=>this._narrow?this._renderTile(e,t,n,r.length):this._renderEditCard(e,t,n,r.length))}
          </div>
        `})}
      <div class="edit-foot">
        <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
        <span>${D(`panel.edit.footer`,e)}</span>
      </div>
      <div class="sr-only" aria-live="polite">${this._drag.announcement}</div>
      ${n&&r?v`<div class="ghost" data-drag-ghost aria-hidden="true">
              ${this._narrow?this._renderTile(r,``,0,0,!0):this._renderEditCard(r,``,0,0,!0)}
            </div>`:b}
    `}_name(e){let t=this.infos.find(t=>t.area.area_id===e);return t?.config?.display_name||t?.area.name||e}_menuItems(e,t,n){let r=this.hass.language;return[{value:`earlier`,label:D(`panel.edit.move_earlier`,r),icon:`mdi:arrow-up`,disabled:t===0},{value:`later`,label:D(`panel.edit.move_later`,r),icon:`mdi:arrow-down`,disabled:t>=n-1},{value:`open`,label:D(`panel.edit.open_room`,r),icon:`mdi:arrow-right`}]}_controls(e,t,n,r){let i=this.hass.language,a=e.area.area_id,o=this._name(a),s=this.hiddenRooms.includes(a);return v`
      <rs-icon-button
        size="sm"
        .icon=${s?`mdi:eye-off-outline`:`mdi:eye-outline`}
        .label=${D(s?`panel.edit.show_room`:`panel.edit.hide_room`,i,{name:o})}
        @click=${()=>this._fire(`room-hidden-changed`,{areaId:a,hidden:!s})}
      ></rs-icon-button>
      <rs-menu
        .label=${D(`panel.edit.more`,i,{name:o})}
        .items=${this._menuItems(a,n,r)}
        @menu-select=${e=>this._onMenu(e.detail.value,t,a)}
      ></rs-menu>
    `}_renderEditCard(e,t,n,r,i=!1){let a=this.hass.language,o=e.area.area_id,s=this.hiddenRooms.includes(o),c=!i&&this._drag.isPlaceholder(o),l=this._name(o);return v`<div
      class="editwrap ${s?`hiddenroom`:``} ${c?`placeholder-slot`:``}"
      data-drag-id=${i?b:o}
      data-drag-group=${i?b:t}
    >
      <rs-room-card
        preview
        .hass=${this.hass}
        .area=${e.area}
        .config=${e.config}
        .climateEntityCount=${e.climateEntityCount}
        .tempSensorCount=${e.tempSensorCount}
        .controlMode=${this.controlMode}
        .climateControlActive=${this.climateControlActive}
      ></rs-room-card>
      <div class="eover" data-drag-handle="mouse">
        <button
          type="button"
          class="grab"
          data-drag-handle
          data-drag-key
          aria-label=${D(`panel.edit.move_handle`,a,{name:l})}
        ></button>
        ${s?v`<span class="hidtag"
                ><ha-icon icon="mdi:eye-off-outline"></ha-icon
                >${D(`panel.edit.hidden`,a)}</span
              >`:b}
        <span class="ectl">${i?b:this._controls(e,t,n,r)}</span>
      </div>
    </div>`}_renderTile(e,t,n,r,i=!1){let a=this.hass.language,o=e.area.area_id,s=this.hiddenRooms.includes(o),c=!i&&this._drag.isPlaceholder(o),l=this._name(o),u=zt(e.config,e.climateEntityCount),d=u===`controlled`?Ht(e.config,this.climateControlActive):null,f=e.config?.live?.current_temp,p=[];return s?p.push(D(`panel.edit.hidden`,a)):(f!=null&&p.push(`${P(f,this.hass)}\u00a0${j(this.hass)}`),d?p.push(D(d.key,a)):u===`outdoor`?p.push(D(`card.outdoor`,a)):u===`unconfigured`?p.push(D(`card.not_set_up`,a)):u===`empty`&&p.push(D(`card.no_climate`,a))),v`<div
      class="etile ${s?`hiddenroom`:``} ${c?`placeholder-slot`:``}"
      data-drag-id=${i?b:o}
      data-drag-group=${i?b:t}
    >
      <button
        type="button"
        class="handle"
        data-drag-handle
        data-drag-key
        aria-label=${D(`panel.edit.move_handle`,a,{name:l})}
      >
        <ha-icon icon="mdi:drag"></ha-icon>
      </button>
      <span
        class="echip ${d?.tone===`heat`?`heat`:d?.tone===`cool`?`cool`:``}"
        aria-hidden="true"
      >
        <ha-icon .icon=${e.area.icon||`mdi:texture-box`}></ha-icon>
      </span>
      <span class="txt">
        <div class="name">${l}</div>
        <div class="sec">${p.join(` · `)}</div>
      </span>
      ${i?b:this._controls(e,t,n,r)}
    </div>`}_onMenu(e,t,n){e===`open`?this._fire(`area-selected`,{areaId:n}):this._drag.moveBy(t,n,e===`earlier`?-1:1)}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}};I([w({attribute:!1})],iu.prototype,`hass`,void 0),I([w({attribute:!1})],iu.prototype,`infos`,void 0),I([w({attribute:!1})],iu.prototype,`hiddenRooms`,void 0),I([w({type:Boolean})],iu.prototype,`groupByFloor`,void 0),I([w({type:String})],iu.prototype,`controlMode`,void 0),I([w({type:Boolean})],iu.prototype,`climateControlActive`,void 0),I([T()],iu.prototype,`_narrow`,void 0),iu=I([C(`rs-dashboard-edit`)],iu),S(),E(),L();var au=4,ou=[0,3,6,9,12,15,18,21,24],su=class extends x{constructor(...e){super(...e),this.week=[],this.editable=!1,this.nowDay=-1,this.nowMinute=-1,this.dayNames=[],this.dayShort=[],this.selected=null,this._preview=null,this._announce=``,this._drag=null,this._suppressClick=!1}static{this.styles=[F,Dn,l`
      :host {
        display: block;
      }

      .grid {
        display: grid;
        grid-template-columns: 44px minmax(0, 1fr) var(--rs-touch);
        column-gap: var(--rs-space-2);
        row-gap: var(--rs-space-2);
        align-items: center;
      }

      .axis {
        grid-column: 2;
        position: relative;
        height: 18px;
        font-size: var(--rs-font-xs);
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .axis span {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
      }

      .axis span:first-child {
        transform: none;
      }

      .axis span.last {
        transform: translateX(-100%);
      }

      /* near midnight the label stays inside the axis instead of hanging over its edge */
      .axis .now-label.start {
        transform: none;
      }

      .axis .now-label.end {
        transform: translateX(-100%);
      }

      .axis .now-label {
        color: var(--primary-text-color);
        font-weight: 500;
        background: var(--rs-surface);
        padding: 0 2px;
      }

      .day {
        display: flex;
        flex-direction: column;
        font-size: var(--rs-font-md);
        line-height: 1.2;
      }

      .day.today {
        color: var(--primary-color);
        font-weight: 500;
      }

      .day small {
        font-size: var(--rs-font-xs);
        font-weight: 400;
      }

      .track {
        position: relative;
        height: 40px;
        border-radius: var(--rs-radius-sm);
        background-color: var(--rs-fill);
        background-image: repeating-linear-gradient(
          to right,
          transparent 0 calc(12.5% - 1px),
          var(--rs-border) calc(12.5% - 1px) 12.5%
        );
        touch-action: pan-y;
        user-select: none;
        -webkit-user-select: none;
      }

      .track.editable {
        cursor: crosshair;
      }

      .block {
        position: absolute;
        top: 3px;
        bottom: 3px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 4px;
        padding: 0 6px;
        overflow: hidden;
        border: 1px solid color-mix(in srgb, var(--block-color) 55%, transparent);
        border-radius: 6px;
        background: color-mix(in srgb, var(--block-color) var(--block-tint), var(--rs-surface));
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--rs-font-sm);
        white-space: nowrap;
        text-overflow: ellipsis;
        cursor: default;
      }

      .editable .block {
        cursor: grab;
      }

      .block:focus-visible,
      .block.selected {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
        z-index: 1;
      }

      .block .text {
        overflow: hidden;
        text-overflow: ellipsis;
        pointer-events: none;
      }

      .edge {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 8px;
        cursor: ew-resize;
      }

      .edge.start {
        left: 0;
      }

      .edge.end {
        right: 0;
      }

      .edge::after {
        content: "";
        position: absolute;
        top: 30%;
        bottom: 30%;
        left: 3px;
        width: 2px;
        border-radius: 1px;
        background: var(--block-color);
        opacity: 0;
      }

      .block:hover .edge::after,
      .block:focus-visible .edge::after,
      .block.selected .edge::after {
        opacity: 0.9;
      }

      .now {
        position: absolute;
        top: -4px;
        bottom: -4px;
        width: 2px;
        margin-left: -1px;
        background: var(--primary-text-color);
        pointer-events: none;
        z-index: 2;
      }

      .dragging,
      .dragging * {
        cursor: grabbing !important;
      }
    `]}blockElement(e,t){return this.renderRoot.querySelector(`.block[data-day="${e}"][data-index="${t}"]`)}render(){let e=this.hass.language,t=this._preview??this.week,n=n=>[{value:`add`,label:D(`schedule_editor.add_block`,e),icon:`mdi:plus`},{value:`copy`,label:D(`schedule_editor.copy_day`,e),icon:`mdi:content-copy`,disabled:t[n].length===0},{value:`clear`,label:D(`schedule_editor.clear_day`,e),icon:`mdi:eraser`,disabled:t[n].length===0}],r=this.nowDay>=0&&this.nowMinute>=0,i=this.nowMinute/or*100,a=e=>r&&Math.abs(e*60-this.nowMinute)<75;return v`
      <div class="grid ${this._drag?.moved?`dragging`:``}">
        <div class="axis" aria-hidden="true">
          ${ou.map(e=>v`<span
                class=${e===24?`last`:``}
                style="left:${e/24*100}%"
                ?hidden=${a(e)}
                >${e}</span
              >`)}
          ${r?v`<span
                  class="now-label ${this.nowMinute<45?`start`:this.nowMinute>1395?`end`:``}"
                  style="left:${i}%"
                  >${dr(this.nowMinute)}</span
                >`:b}
        </div>
        <span></span>
        ${t.map((t,a)=>{let o=a===this.nowDay;return v`
            <div class="day ${o?`today`:``}">
              <span aria-hidden="true">${this.dayShort[a]}</span>
              <span class="sr-only">${this.dayNames[a]}</span>
              ${o?v`<small>${D(`schedule_editor.today`,e)}</small>`:b}
            </div>
            <div
              class="track ${this.editable?`editable`:``}"
              data-day=${a}
              role="group"
              aria-label=${this.dayNames[a]}
              @pointerdown=${this._onPointerDown}
              @pointermove=${this._onPointerMove}
              @pointerup=${this._onPointerUp}
              @pointercancel=${this._onPointerCancel}
            >
              ${t.map((e,t)=>this._renderBlock(e,a,t))}
              ${o&&r?v`<span class="now" style="left:${i}%"></span>`:b}
            </div>
            ${this.editable?v`<rs-menu
                    .items=${n(a)}
                    .label=${D(`schedule_editor.day_actions`,e,{day:this.dayNames[a]})}
                    @menu-select=${e=>this._fire(`day-action`,{day:a,action:e.detail.value})}
                  ></rs-menu>`:v`<span></span>`}
          `})}
      </div>
      <div class="sr-only" aria-live="polite">${this._announce}</div>
    `}_renderBlock(e,t,n){let r=this.look(e,t),i=e.end-e.start,a=i>=120?r.label:i>=60?r.short:``,o=this.selected?.day===t&&this.selected?.index===n,s=`left:${e.start/or*100}%;width:${i/or*100}%;--block-color:${r.color};--block-tint:${r.tint}%`;return this.editable?v`<button
      type="button"
      class="block ${o?`selected`:``}"
      style=${s}
      data-day=${t}
      data-index=${n}
      aria-label=${r.description}
      aria-haspopup="dialog"
      @click=${e=>this._onBlockClick(e,t,n)}
      @keydown=${e=>this._onBlockKey(e,t,n)}
    >
      <span class="edge start" data-edge="start" aria-hidden="true"></span>
      <span class="text">${a}</span>
      <span class="edge end" data-edge="end" aria-hidden="true"></span>
    </button>`:v`<div
        class="block"
        style=${s}
        role="img"
        aria-label=${r.description}
        data-day=${t}
        data-index=${n}
      >
        <span class="text">${a}</span>
      </div>`}_minuteAt(e,t){let n=e.getBoundingClientRect(),r=(t-n.left)/Math.max(1,n.width);return Math.max(0,Math.min(or,r*or))}_onPointerDown(e){if(!this.editable||e.button!==0||this._drag)return;this._suppressClick=!1;let t=e.currentTarget,n=Number(t.dataset.day),r=e.composedPath()[0],i=r.closest(`.block`),a=this._minuteAt(t,e.clientX),o=`create`,s=-1,c=0;i&&(s=Number(i.dataset.index),c=this.week[n][s]?.start??0,o=r.dataset.edge??`move`),this._drag={mode:o,day:n,index:s,pointerId:e.pointerId,originX:e.clientX,originMinute:a,blockStart:c,track:t,moved:!1}}_onPointerMove(e){let t=this._drag;if(!t||e.pointerId!==t.pointerId||!t.moved&&Math.abs(e.clientX-t.originX)<au)return;t.moved||=(t.track.setPointerCapture(e.pointerId),!0);let n=this._minuteAt(t.track,e.clientX),{day:r,index:i}=t,a=null;if(t.mode===`move`)a=xr(this.week,r,i,_r(t.blockStart+n-t.originMinute));else if(t.mode===`start`||t.mode===`end`)a=Sr(this.week,r,i,t.mode,_r(n));else{let e=Math.floor(t.originMinute/15)*15;a=wr(this.week,r,e,_r(n))?.week??null}this._preview=a}_onPointerUp(e){let t=this._drag;if(!t||e.pointerId!==t.pointerId)return;this._drag=null;let n=this._preview;if(this._preview=null,!t.moved||(this._suppressClick=t.mode!==`create`,!n||gr(n,this.week)))return;let r=t.index;if(t.mode===`create`)r=n[t.day].findIndex(e=>!this.week[t.day].some(t=>t.start===e.start&&t.end===e.end));else{let e=n[t.day].find(e=>!this.week[t.day].some(t=>t.start===e.start&&t.end===e.end));r=e?n[t.day].indexOf(e):r}this._fire(`week-change`,{week:n,day:t.day,index:r,created:t.mode===`create`});let i=n[t.day][r];i&&(this._announce=`${this.dayNames[t.day]} ${dr(i.start)}–${dr(i.end)}`)}_onPointerCancel(){this._drag=null,this._preview=null}_onBlockClick(e,t,n){e.stopPropagation(),this._suppressClick?this._suppressClick=!1:this._fire(`block-open`,{day:t,index:n,anchor:e.currentTarget})}_onBlockKey(e,t,n){let r=this.week[t][n];if(!r)return;if(e.key===`Delete`||e.key===`Backspace`){e.preventDefault(),this._fire(`block-delete`,{day:t,index:n});return}if(e.key!==`ArrowLeft`&&e.key!==`ArrowRight`)return;e.preventDefault();let i=e.key===`ArrowRight`?15:-15,a=e.shiftKey?Sr(this.week,t,n,`end`,r.end+i):xr(this.week,t,n,r.start+i);if(a===this.week)return;let o=a[t][n];this._announce=`${this.dayNames[t]} ${dr(o.start)}–${dr(o.end)}`,this._fire(`week-change`,{week:a,day:t,index:n,created:!1})}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}};I([w({attribute:!1})],su.prototype,`hass`,void 0),I([w({attribute:!1})],su.prototype,`week`,void 0),I([w({type:Boolean})],su.prototype,`editable`,void 0),I([w({type:Number})],su.prototype,`nowDay`,void 0),I([w({type:Number})],su.prototype,`nowMinute`,void 0),I([w({attribute:!1})],su.prototype,`look`,void 0),I([w({attribute:!1})],su.prototype,`dayNames`,void 0),I([w({attribute:!1})],su.prototype,`dayShort`,void 0),I([w({attribute:!1})],su.prototype,`selected`,void 0),I([T()],su.prototype,`_preview`,void 0),I([T()],su.prototype,`_announce`,void 0),su=I([C(`rs-week-grid`)],su),S(),E(),L();var cu=class extends x{constructor(...e){super(...e),this.others=[],this.sides={heat:!0,cool:!0},this.defaults={heat:21,cool:24},this.comfortText=``,this.nextDayName=``,this.blockKey=``,this.cover=!1,this.gateOnly=!1,this._start=0,this._end=60,this._own=!1,this._heat=21,this._cool=24,this._position=0}static{this.styles=[F,li,l`
      :host {
        display: block;
      }

      .times {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--rs-space-3);
      }

      label {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-1);
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      select {
        height: var(--rs-touch);
        padding: 0 var(--rs-space-2);
        border: 1px solid var(--rs-border);
        border-radius: var(--rs-radius-sm);
        background-color: var(--rs-surface);
        color: var(--primary-text-color);
        font: inherit;
        font-size: 16px;
        font-variant-numeric: tabular-nums;
      }

      /* the open list is drawn by the browser; without its own colours it stays light in dark mode */
      select option {
        background-color: var(--rs-surface);
        color: var(--primary-text-color);
      }

      select:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      select[aria-invalid="true"] {
        border-color: var(--rs-err);
      }

      .error {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-2);
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--rs-err-text);
      }

      .section {
        margin-top: var(--rs-space-4);
      }

      .section-title {
        margin: 0 0 var(--rs-space-2);
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      .hint {
        margin: var(--rs-space-2) 0 0;
        font-size: var(--rs-font-sm);
        line-height: 1.4;
        color: var(--secondary-text-color);
      }

      .footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-4);
        padding-top: var(--rs-space-3);
        border-top: 1px solid var(--rs-border);
      }
    `]}willUpdate(e){e.has(`blockKey`)||e.has(`block`)&&!e.get(`block`)?this._reset():e.has(`block`)&&this.block&&(this._start=this.block.start,this._end=this.block.end)}_reset(){if(!this.block)return;this._start=this.block.start,this._end=this.block.end;let e=jr(this.block);this._own=!Mr(this.block),this._heat=e.heat??e.single??this.defaults.heat,this._cool=e.cool??e.single??this.defaults.cool,this._position=Fr(this.block)??0}render(){if(!this.block)return b;let e=this.hass.language,t=this._timeError();return v`
      <div class="times">
        <label>
          ${D(`schedule_editor.from`,e)}
          <select
            style=${`color-scheme: ${this.hass.themes?.darkMode?`dark`:`light`}`}
            aria-invalid=${t?`true`:`false`}
            @change=${e=>this._onTime(`start`,e)}
          >
            ${this._options(0,or-15,this._start)}
          </select>
        </label>
        <label>
          ${D(`schedule_editor.to`,e)}
          <select
            style=${`color-scheme: ${this.hass.themes?.darkMode?`dark`:`light`}`}
            aria-invalid=${t?`true`:`false`}
            aria-describedby="time-error"
            @change=${e=>this._onTime(`end`,e)}
          >
            ${this._options(15,or,this._end)}
          </select>
        </label>
      </div>
      ${t?v`<div class="error" id="time-error" role="alert">
              <span>${t}</span>
              ${this._end<this._start?v`<ha-button appearance="outlined" @click=${this._onSplit}
                      >${D(`schedule_editor.split`,e)}</ha-button
                    >`:b}
            </div>`:b}
      ${this.cover?this._renderPosition():this._renderTemperature()}
      <div class="footer">
        <ha-button variant="danger" appearance="plain" @click=${this._onDelete}>
          <ha-icon slot="start" icon="mdi:delete-outline"></ha-icon>
          ${D(`schedule_editor.delete_block`,e)}
        </ha-button>
        <ha-button @click=${this._onDone}>${D(`schedule.done`,e)}</ha-button>
      </div>
    `}_renderTemperature(){let e=this.hass.language;return v`<div class="section">
      <p class="section-title" id="temp-title">${D(`schedule_editor.temperature`,e)}</p>
      <rs-segmented
        .label=${D(`schedule_editor.temperature`,e)}
        .options=${[{value:`comfort`,label:D(`override.comfort`,e),icon:`mdi:sofa`},{value:`own`,label:D(`schedule_editor.own`,e),icon:`mdi:thermometer`}]}
        .value=${this._own?`own`:`comfort`}
        @value-changed=${this._onKind}
      ></rs-segmented>
      ${this._own?this._renderOwn():v`<p class="hint">${this._comfortHint()}</p>`}
    </div>`}_renderPosition(){let e=this.hass.language;return v`<div class="section">
      <rs-number-field
        .label=${D(`schedule_editor.cover_position`,e)}
        suffix="%"
        .min=${0}
        .max=${100}
        .step=${1}
        .value=${this._position}
        .hint=${D(this.gateOnly?`schedule_editor.cover_position_gate`:`schedule_editor.cover_position_hint`,e)}
        @value-changed=${this._onPosition}
      ></rs-number-field>
    </div>`}_renderOwn(){let e=this.hass.language,t=en(this.hass)?1:.5,n=Math.ceil(M(5,this.hass)),r=Math.floor(M(35,this.hass)),i=e=>`${k(e,0,1)}\u00a0${j(this.hass)}`,a=this.sides.heat&&this.sides.cool;return v`
      ${this.sides.heat?v`<div class="temp-row heat">
              <span
                ><ha-icon icon="mdi:fire" aria-hidden="true"></ha-icon>${D(a?`schedule_editor.heat_below`:`schedule_editor.target`,e)}</span
              >
              <rs-stepper
                .language=${e}
                .label=${D(a?`schedule_editor.heat_below`:`schedule_editor.target`,e)}
                .value=${this._heat}
                .min=${n}
                .max=${r}
                .step=${t}
                .display=${i(this._heat)}
                @value-changed=${e=>this._onTemp(`heat`,e.detail.value)}
              ></rs-stepper>
            </div>`:b}
      ${this.sides.cool?v`<div class="temp-row cool">
              <span
                ><ha-icon icon="mdi:snowflake" aria-hidden="true"></ha-icon>${D(a?`schedule_editor.cool_above`:`schedule_editor.target`,e)}</span
              >
              <rs-stepper
                .language=${e}
                .label=${D(a?`schedule_editor.cool_above`:`schedule_editor.target`,e)}
                .value=${this._cool}
                .min=${n}
                .max=${r}
                .step=${t}
                .display=${i(this._cool)}
                @value-changed=${e=>this._onTemp(`cool`,e.detail.value)}
              ></rs-stepper>
            </div>`:b}
    `}_comfortHint(){let e=this.hass.language;return this.comfortText?D(`schedule_editor.comfort_hint`,e,{rooms:this.comfortText}):D(`schedule_editor.comfort_hint_plain`,e)}_options(e,t,n){let r=[];for(let n=e;n<=t;n+=15)r.push(n);return r.includes(n)||r.push(n),r.sort((e,t)=>e-t),r.map(e=>v`<option value=${String(e)} ?selected=${e===n}>${dr(e)}</option>`)}_timeError(){let e=this.hass.language;if(this._end<this._start)return D(`schedule_editor.error_before_start_midnight`,e,{day:this.nextDayName});if(this._end===this._start)return D(`schedule_editor.error_empty`,e);let t=this.others.find(e=>e.start<this._end&&this._start<e.end);return t?D(`schedule_editor.error_overlap`,e,{range:`${dr(t.start)}–${dr(t.end)}`}):``}_onTime(e,t){let n=Number(t.target.value);e===`start`?this._start=n:this._end=n,this._timeError()||this._fire(`block-times`,{start:this._start,end:this._end})}_onSplit(){this._fire(`block-split`,{start:this._start,endNextDay:this._end})}_onKind(e){this._own=e.detail.value===`own`,this._fire(`block-temps`,{temps:this._own?{...this.sides.heat?{heat:this._heat}:{},...this.sides.cool?{cool:this._cool}:{}}:null})}_onTemp(e,t){let n=Pr(t,en(this.hass)?1:.5),r={};e===`heat`?(this._heat=r.heat=n,this.sides.cool&&this._cool<n&&(this._cool=r.cool=n)):(this._cool=r.cool=n,this.sides.heat&&this._heat>n&&(this._heat=r.heat=n)),this._fire(`block-temps`,{temps:r})}_onPosition(e){e.detail.value!=null&&(this._position=e.detail.value,this._fire(`block-position`,{position:this._position}))}_onDelete(){this._fire(`block-delete`,{})}_onDone(){this._fire(`block-done`,{})}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}};I([w({attribute:!1})],cu.prototype,`hass`,void 0),I([w({attribute:!1})],cu.prototype,`block`,void 0),I([w({attribute:!1})],cu.prototype,`others`,void 0),I([w({attribute:!1})],cu.prototype,`sides`,void 0),I([w({attribute:!1})],cu.prototype,`defaults`,void 0),I([w({type:String})],cu.prototype,`comfortText`,void 0),I([w({type:String})],cu.prototype,`nextDayName`,void 0),I([w({type:String})],cu.prototype,`blockKey`,void 0),I([w({type:Boolean})],cu.prototype,`cover`,void 0),I([w({type:Boolean})],cu.prototype,`gateOnly`,void 0),I([T()],cu.prototype,`_start`,void 0),I([T()],cu.prototype,`_end`,void 0),I([T()],cu.prototype,`_own`,void 0),I([T()],cu.prototype,`_heat`,void 0),I([T()],cu.prototype,`_cool`,void 0),I([T()],cu.prototype,`_position`,void 0),cu=I([C(`rs-block-form`)],cu),S(),E(),L();var lu=800,uu=600,du={heat:!0,cool:!0},Q=class extends x{constructor(...e){super(...e),this.entityId=``,this.roomId=``,this.rooms={},this.kind=``,this.scheduleOffAction=`eco`,this._loaded=null,this._loadError=``,this._missing=!1,this._week=cr(),this._savedName=``,this._name=``,this._mobile=!1,this._open=null,this._dialog=null,this._now={day:-1,minute:-1},this._saveError=``,this._conflict=!1,this._busy=!1,this._dialogError=``,this._freshRooms=null,this._savedJson=``,this._remoteSnapshot=``,this._saving=null,this._deleting=!1,this._host=null,this._loadToken=0,this._openSeq=0,this._returnFocus=null,this._focusedKey=``,this._onDocPointer=e=>{let t=this.renderRoot.querySelector(`.pop`),n=e.composedPath();if(t&&n.includes(t))return;let r=this._open?this._grid?.blockElement(this._open.day,this._open.index):null;r&&n.includes(r)||this._closeBlock(!1)},this._onViewport=e=>{let t=this.renderRoot.querySelector(`.pop`);if(!t||!this._open||e.type===`scroll`&&e.composedPath().includes(t))return;let n=this._grid?.blockElement(this._open.day,this._open.index);n&&In(n,t)},this._removeFromRoom=async()=>{this._busy=!0,this._dialogError=``;try{let e=await this._flush();if(e){this._dialogError=e;return}let t=(await this._fetchRooms())[this.roomId];t&&await this._dropFromRoom(t,[this._cover?`cover`:`climate`]),this._dialog=null,this._closed()}catch(e){this._dialogError=B(e,D(`error.unknown`,this.hass.language),this.hass.language)}finally{this._busy=!1}}}static{this.styles=[F,kn,er,l`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-4);
      }

      .notice {
        display: flex;
        gap: var(--rs-space-3);
        align-items: flex-start;
        padding: var(--rs-space-3) var(--rs-space-4);
        border-radius: var(--rs-radius);
        background: var(--rs-fill);
        font-size: var(--rs-font-md);
        line-height: 1.45;
      }

      .notice ha-icon {
        --mdc-icon-size: 20px;
        color: var(--primary-color);
        flex: none;
      }

      .notice.warn ha-icon {
        color: var(--rs-warn);
      }

      .notice.error ha-icon {
        color: var(--rs-err);
      }

      ha-card.head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--rs-space-3) var(--rs-space-4);
        padding: var(--rs-space-4);
      }

      .head-icon {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--rs-fill);
        color: var(--secondary-text-color);
        flex: none;
        --mdc-icon-size: 24px;
      }

      .name {
        flex: 1 1 260px;
        min-width: 0;
      }

      .name-error {
        margin-top: var(--rs-space-1);
        font-size: var(--rs-font-sm);
        color: var(--rs-err-text);
      }

      .name-text {
        font-size: var(--rs-font-xl);
        overflow-wrap: anywhere;
      }

      .meta {
        flex: 1 1 260px;
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
        min-width: 0;
        font-size: var(--rs-font-sm);
        color: var(--secondary-text-color);
      }

      code {
        font-size: var(--rs-font-sm);
        overflow-wrap: anywhere;
      }

      .users {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .card-body {
        padding: 0 var(--rs-space-4) var(--rs-space-3);
      }

      .hint {
        margin: 0 0 var(--rs-space-3);
        font-size: var(--rs-font-sm);
        line-height: 1.45;
        color: var(--secondary-text-color);
      }

      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: var(--rs-space-2) var(--rs-space-4);
        margin-top: var(--rs-space-4);
        font-size: var(--rs-font-sm);
        line-height: 1.45;
        color: var(--secondary-text-color);
      }

      .legend span {
        display: inline-flex;
        align-items: center;
        gap: var(--rs-space-2);
      }

      .legend b {
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .swatch {
        width: 22px;
        height: 12px;
        border-radius: 3px;
        flex: none;
        border: 1px solid color-mix(in srgb, var(--swatch) 55%, transparent);
        background: color-mix(in srgb, var(--swatch) var(--swatch-tint), var(--rs-surface));
      }

      .legend .lines {
        flex-basis: 100%;
        display: block;
      }

      .strip {
        position: relative;
        height: 6px;
        border-radius: 3px;
        background: var(--rs-fill);
        overflow: hidden;
      }

      .strip i {
        position: absolute;
        top: 0;
        bottom: 0;
        background: color-mix(in srgb, var(--strip-color, var(--rs-heat)) 55%, transparent);
      }

      .strip .now {
        background: var(--primary-text-color);
        width: 2px;
      }

      .day-strip {
        margin: var(--rs-space-1) var(--rs-space-4) var(--rs-space-2);
        height: 8px;
        border-radius: 4px;
      }

      .today-chip {
        font-size: var(--rs-font-sm);
        color: var(--primary-color);
      }

      .days {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-4);
      }

      .empty-day {
        padding: var(--rs-space-2) var(--rs-space-4);
        font-size: var(--rs-font-md);
        color: var(--secondary-text-color);
      }

      .pop {
        width: min(340px, calc(100vw - 16px));
        max-height: calc(100vh - 16px);
        overflow-y: auto;
        padding: var(--rs-space-3) var(--rs-space-4) var(--rs-space-4);
      }

      .pop:popover-open {
        padding: var(--rs-space-3) var(--rs-space-4) var(--rs-space-4);
        overflow-y: auto;
      }

      .pop-head {
        display: flex;
        align-items: flex-start;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
      }

      .pop-head div {
        flex: 1;
        min-width: 0;
      }

      .pop-head b {
        display: block;
        font-weight: 500;
        font-size: var(--rs-font-lg);
      }

      .pop-head small {
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .confirm p {
        margin: 0 0 var(--rs-space-3);
        line-height: 1.5;
      }

      .confirm .muted {
        color: var(--secondary-text-color);
        font-size: var(--rs-font-md);
      }

      .confirm .error {
        color: var(--rs-err-text);
      }

      .actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
        margin-top: var(--rs-space-4);
      }

      .actions .grow {
        flex: 1;
      }

      .presets {
        display: flex;
        flex-wrap: wrap;
        gap: var(--rs-space-2);
        margin-bottom: var(--rs-space-3);
      }

      .presets button {
        min-height: 36px;
        padding: 0 var(--rs-space-3);
        border: 1px solid var(--rs-border);
        border-radius: 18px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--rs-font-md);
        cursor: pointer;
      }

      @media (pointer: coarse) {
        .presets button {
          min-height: var(--rs-touch);
          border-radius: calc(var(--rs-touch) / 2);
        }
      }

      .presets button:hover {
        background: var(--rs-fill);
      }

      .presets button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 1px;
      }

      .day-check {
        display: flex;
        align-items: center;
        gap: var(--rs-space-3);
        min-height: var(--rs-touch);
        padding: var(--rs-space-1) 0;
        border-top: 1px solid var(--rs-border);
        cursor: pointer;
      }

      .day-check input {
        width: 20px;
        height: 20px;
        margin: 0 2px;
        accent-color: var(--primary-color);
        flex: none;
      }

      .day-check span {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .day-check small {
        color: var(--secondary-text-color);
        font-size: var(--rs-font-sm);
      }

      .day-check .strip {
        width: 96px;
        flex: none;
      }

      .day-check.source {
        cursor: default;
      }

      .day-check.source ha-icon {
        --mdc-icon-size: 20px;
        width: 24px;
        color: var(--secondary-text-color);
      }

      @media (max-width: 600px) {
        .day-check .strip {
          display: none;
        }
      }
    `]}connectedCallback(){super.connectedCallback();let e=this.getRootNode();this._host=e instanceof ShadowRoot?e.host:null,this._tick(),this._clock=setInterval(()=>this._tick(),3e4),this._resize??=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0;t>0&&(this._mobile=t<=uu)}),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._clock&&clearInterval(this._clock),this._resize?.disconnect(),this._removePopListeners(),(this._timer||this._saving)&&this._flush().then(e=>{let t=this._host?.isConnected?this._host:document.querySelector(`home-assistant`);e&&t&&$i(t,e,this.hass.language)})}flush(){return this._flush()}willUpdate(e){e.has(`rooms`)&&(this._freshRooms=null),(e.has(`entityId`)&&this.entityId||this._missing&&e.has(`hass`)&&this.hass.states[this.entityId])&&this._load()}updated(e){(e.has(`_open`)||e.has(`_mobile`))&&this._placePopover()}_tick(){this._now=Wr(this.hass?.config?.time_zone)}async _load(){let e=++this._loadToken;if(this._loaded=null,this._loadError=``,this._open=null,this._missing=!this.hass.states[this.entityId],!this._missing)try{this._fetchRooms().catch(()=>void 0);let t=await Zr(this.hass,this.entityId);if(e!==this._loadToken)return;this._loaded=t,this._week=t.week,this._name=t.name,this._savedName=t.name,this._savedJson=this._payloadJson(),this._remoteSnapshot=t.snapshot}catch(t){if(e!==this._loadToken)return;this._loadError=B(t,D(`error.unknown`,this.hass.language),this.hass.language)}}get _canEdit(){return!!this._loaded?.itemId&&Jr(this.hass)}get _effectiveName(){return this._name.trim()||this._savedName}_payloadJson(){return JSON.stringify({name:this._effectiveName,week:hr(this._week)})}_change(e){this._week=this._cover||this._coverUsers().length?Lr(e):e,this._open&&!this._week[this._open.day]?.[this._open.index]&&this._closeBlock(),this._scheduleSave()}_scheduleSave(){this._timer&&clearTimeout(this._timer),this._timer=setTimeout(()=>void this._flush(),lu)}async _flush(){for(this._timer&&clearTimeout(this._timer),this._timer=void 0;;){if(this._saving){let e=await this._saving;if(e)return e;continue}let e=this._loaded;if(this._deleting||!e?.itemId||!this._canEdit||!this._effectiveName)return``;let t=this._payloadJson();if(t===this._savedJson)return``;this._saving=this._save(e,t).finally(()=>{this._saving=null})}}async _save(e,t){let n=this.hass.language,r=e.itemId,{name:i,week:a}=JSON.parse(t);this._status(`saving`);try{let o=await $r(this.hass,r);if(!o)return this._missing=!0,this._status(`error`),D(`schedule_editor.not_found`,n,{entity:this.entityId});if(Qr(o)!==this._remoteSnapshot)return this._applyRemote(e,o),this._conflict=!0,this._status(`error`),D(`schedule_editor.conflict`,n);let s=await ei(this.hass,r,i,e.icon,mr(a));return this._remoteSnapshot=Qr(s??{name:i,icon:e.icon,...a}),this._savedJson=t,this._savedName=i,this._saveError=``,this._conflict=!1,this._status(`saved`),``}catch(e){return this._saveError=B(e,D(`error.unknown`,n),n),this._status(`error`),D(`schedule_editor.save_error`,n,{error:this._saveError})}}_applyRemote(e,t){this._open&&this._closeBlock(!1),this._loaded={...e,name:t.name,icon:t.icon},this._week=mr(t),this._name=t.name,this._savedName=t.name,this._savedJson=this._payloadJson(),this._remoteSnapshot=Qr(t)}_status(e){let t=this.isConnected?this:this._host;t&&z(t,e)}get _rooms(){return this._freshRooms??this.rooms}async _fetchRooms(){let e=await this.hass.callWS({type:`thermalaccountant/rooms/list`});return this._freshRooms=e.rooms,e.rooms}_roomName(e){return this._rooms[e]?.display_name||this.hass.areas?.[e]?.name||e}_uses(e){return(e??[]).some(e=>e.entity_id===this.entityId)}get _cover(){if(this.kind)return this.kind===`cover`;let e=Object.values(this._rooms),t=e.some(e=>this._uses(e.schedules));return e.some(e=>this._uses(e.cover_schedules))?!t:!t&&Rr(this._week)}_using(e){return{id:e.area_id,name:this._roomName(e.area_id),icon:this.hass.areas?.[e.area_id]?.icon||`mdi:texture-box`,mode:e.climate_mode??`auto`,config:e}}_climateUsers(e=this._rooms){return Object.values(e).filter(e=>this._uses(e.schedules)).map(e=>this._using(e))}_coverUsers(e=this._rooms){return Object.values(e).filter(e=>this._uses(e.cover_schedules)).map(e=>({...this._using(e),coverMode:(e.cover_schedules??[]).find(e=>e.entity_id===this.entityId)?.mode??`force`}))}_users(e=this._rooms){return this._cover?this._coverUsers(e):this._climateUsers(e)}_modeRooms(e){if(e.length)return e.map(e=>e.config);let t=this._rooms[this.roomId];return t?[t]:[]}_band(e,t){let n=t===`comfort`?e.comfort_heat??e.comfort_temp??21:e.eco_heat??e.eco_temp??17,r=t===`comfort`?e.comfort_cool??24:e.eco_cool??27,i=e=>P(e,this.hass,0,1),a=j(this.hass);return e.climate_mode===`heat_only`?`${i(n)}\u00a0${a}`:e.climate_mode===`cool_only`?`${i(r)}\u00a0${a}`:`${i(n)}–${i(r)}\u00a0${a}`}_bandList(e,t){return e.length===1?this._band(e[0],t):e.map(e=>`${this._roomName(e.area_id)} ${this._band(e,t)}`).join(`, `)}_dayNames(e){let t=new Intl.DateTimeFormat(O,{weekday:e,timeZone:`UTC`});return[0,1,2,3,4,5,6].map(e=>t.format(new Date(Date.UTC(2024,0,1+e))))}_temp(e){return k(e,0,1)}_tempText(e,t){let n=this.hass.language;if(Mr(e))return D(`override.comfort`,n);let r=jr(e),i=t?`\u00a0${j(this.hass)}`:`°`;if(r.heat!==void 0&&r.cool!==void 0)return`${this._temp(r.heat)}–${this._temp(r.cool)}${i}`;let a=r.heat??r.cool??r.single;return a===void 0?D(`override.comfort`,n):`${this._temp(a)}${i}`}_positionText(e){let t=this.hass.language,n=Fr(e)??0;return n<=0?D(`schedule_editor.cover_closed`,t):n>=100?D(`schedule_editor.cover_open`,t):A(n)}_coverLook(){let e=this._dayNames(`long`);return(t,n)=>{let r=Fr(t)??0,i=this._positionText(t);return{label:i,short:i,description:`${e[n]} ${dr(t.start)}–${dr(t.end)}, ${i}`,color:`var(--primary-color)`,tint:Math.round(14+(100-r)/100*30)}}}_lookFactory(e){if(this._cover)return this._coverLook();let t=e.length>0&&e.every(e=>e.climate_mode===`cool_only`),n=e[0],r=M(n?.comfort_heat??n?.comfort_temp??21,this.hass),i=M(n?.comfort_cool??24,this.hass),a=en(this.hass)?5/9*7:7,o=this._dayNames(`long`);return(e,n)=>{let s=jr(e),c=Mr(e),l=t?`var(--rs-cool)`:`var(--rs-heat)`,u=22;return c||(s.heat!==void 0||s.single!==void 0?u=22+((s.heat??s.single)-r)*a:s.cool!==void 0&&(l=`var(--rs-cool)`,u=22+(i-s.cool)*a)),{label:this._tempText(e,!1),short:c?``:this._tempText(e,!1),description:`${o[n]} ${dr(e.start)}–${dr(e.end)}, ${this._tempText(e,!0)}`,color:l,tint:Math.round(Math.max(10,Math.min(45,u)))}}}render(){let e=this.hass.language;if(this._missing)return v`<div class="notice" role="status">
        <ha-icon icon="mdi:calendar-remove-outline" aria-hidden="true"></ha-icon>
        <span>${D(`schedule_editor.not_found`,e,{entity:this.entityId})}</span>
      </div>`;if(this._loadError)return v`<div class="notice error" role="alert">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <span>${D(`schedule_editor.load_error`,e,{error:this._loadError})}</span>
      </div>`;if(!this._loaded)return v`<div class="notice"><span>${D(`panel.loading`,e)}</span></div>`;let t=this._users(),n=this._modeRooms(t),r=this._lookFactory(n),i=this._canEdit;return v`
      ${this._renderNotices(t,i)} ${this._renderHead(t,i)}
      ${this._mobile?v`${this._renderLegendCard(n)}
              <div class="days">
                ${this._week.map((e,t)=>this._renderDayCard(t,r,i))}
              </div>`:this._renderWeekCard(r,n,i)}
      ${i?this._renderDeleteRow(t):b}
      ${this._renderBlockEditor(n,t)} ${this._renderDialog(t,r)}
    `}_renderNotices(e,t){let n=this.hass.language,r=e.filter(e=>e.id!==this.roomId);return v`
      ${this._loaded?.itemId?t?b:v`<div class="notice">
                <ha-icon icon="mdi:lock-outline"></ha-icon>
                <span>${D(`schedule_editor.admin_notice`,n)}</span>
              </div>`:v`<div class="notice">
              <ha-icon icon="mdi:file-code-outline"></ha-icon>
              <span>${D(`schedule_editor.yaml_notice`,n)}</span>
            </div>`}
      ${t&&this.roomId&&r.length>0?v`<div class="notice warn">
              <ha-icon icon="mdi:account-multiple-outline"></ha-icon>
              <span
                >${D(`schedule_editor.shared_notice`,n,{rooms:r.map(e=>e.name).join(`, `)})}</span
              >
            </div>`:b}
      ${this._renderMixedNotice()}
      ${this._conflict?v`<div class="notice warn" role="alert">
              <ha-icon icon="mdi:sync-alert"></ha-icon>
              <span>${D(`schedule_editor.conflict`,n)}</span>
            </div>`:b}
      ${this._saveError?v`<div class="notice error" role="alert">
              <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
              <span>${D(`schedule_editor.save_error`,n,{error:this._saveError})}</span>
            </div>`:b}
    `}_renderMixedNotice(){let e=this._climateUsers(),t=this._coverUsers();return!e.length||!t.length?b:v`<div class="notice warn">
      <ha-icon icon="mdi:information-outline"></ha-icon>
      <span
        >${D(`schedule_editor.mixed_notice`,this.hass.language,{climate:e.map(e=>e.name).join(`, `),cover:t.map(e=>e.name).join(`, `)})}</span
      >
    </div>`}_renderHead(e,t){let n=this.hass.language,r=t&&!this._name.trim();return v`<ha-card class="head">
      <span class="head-icon" aria-hidden="true"
        ><ha-icon .icon=${this._loaded?.icon||`mdi:calendar-clock`}></ha-icon
      ></span>
      <div class="name">
        ${t?v`<ha-textfield
                  .label=${D(`schedule_editor.name`,n)}
                  .value=${this._name}
                  required
                  .invalid=${r}
                  autocomplete="off"
                  @input=${this._onName}
                ></ha-textfield>
                ${r?v`<div class="name-error" role="alert">
                        ${D(`schedule_editor.name_kept`,n,{name:this._savedName})}
                      </div>`:b}`:v`<div class="name-text">${this._name}</div>`}
      </div>
      <div class="meta">
        <code>${this.entityId}</code>
        <div class="users">
          ${e.length?v`<span>${D(`schedule_editor.used_by`,n)}</span> ${e.map(e=>v`<rs-pill .icon=${e.icon}
                        >${e.name}${e.coverMode?` · ${D(e.coverMode===`gate`?`covers.schedule_mode_gate`:`covers.schedule_mode_force`,n)}`:``}</rs-pill
                      >`)}`:v`<span>${D(`schedule_editor.unused`,n)}</span>`}
        </div>
      </div>
    </ha-card>`}_stripBlocks(e,t=-1,n){return v`${e.map(e=>v`<i
          style="left:${e.start/1440*100}%;width:${(e.end-e.start)/1440*100}%${n?`;--strip-color:${n(e).color}`:``}"
        ></i>`)}${t>=0?v`<i class="now" style="left:${t/1440*100}%"></i>`:b}`}_renderWeekCard(e,t,n){let r=this.hass.language;return v`<rs-list-card
      .heading=${D(`schedule_editor.week`,r)}
      .info=${n?D(`schedule_editor.keyboard_hint`,r):``}
      unclipped
    >
      <div class="card-body">
        ${n?v`<p class="hint">${D(`schedule_editor.drag_hint`,r)}</p>`:b}
        <rs-week-grid
          .hass=${this.hass}
          .week=${this._week}
          .editable=${n}
          .nowDay=${this._now.day}
          .nowMinute=${this._now.minute}
          .look=${e}
          .dayNames=${this._dayNames(`long`)}
          .dayShort=${this._dayNames(`short`)}
          .selected=${this._open}
          @week-change=${this._onGridChange}
          @block-open=${this._onBlockOpen}
          @block-delete=${e=>this._deleteBlock(e.detail.day,e.detail.index)}
          @day-action=${e=>this._onDayAction(e.detail.day,e.detail.action)}
        ></rs-week-grid>
        ${this._renderLegend(t)}
      </div>
    </rs-list-card>`}_renderLegendCard(e){return v`<rs-list-card
      ><div class="card-body">${this._renderLegend(e)}</div></rs-list-card
    >`}_renderLegend(e){let t=this.hass.language;if(this._cover)return v`<div class="legend">
        <span
          ><i class="swatch" style="--swatch:var(--primary-color);--swatch-tint:40%"></i
          ><b>${D(`schedule_editor.cover_block`,t)}</b>
          ${D(`schedule_editor.cover_block_legend`,t)}</span
        >
        <span
          ><i class="swatch" style="--swatch:var(--secondary-text-color);--swatch-tint:0%"></i
          ><b>${D(`schedule_editor.cover_no_block`,t)}</b>
          ${D(`schedule_editor.cover_no_block_legend`,t)}</span
        >
      </div>`;let n=e.length>0&&e.every(e=>e.climate_mode===`cool_only`)?`var(--rs-cool)`:`var(--rs-heat)`,r=this.scheduleOffAction===`off`,i=this._ownTempKinds();return v`<div class="legend">
      <span
        ><i class="swatch" style="--swatch:${n};--swatch-tint:22%"></i
        ><b>${D(`override.comfort`,t)}</b> ${e.length?this._bandList(e,`comfort`):``}</span
      >
      ${i.warm?v`<span
              ><i class="swatch" style="--swatch:${n};--swatch-tint:40%"></i
              ><b>${D(`schedule_editor.own_title`,t)}</b>
              ${D(`schedule_editor.own_legend`,t)}</span
            >`:b}
      ${i.cool?v`<span
              ><i class="swatch" style="--swatch:var(--rs-cool);--swatch-tint:40%"></i
              ><b>${D(`schedule_editor.own_title`,t)}</b>
              ${D(`schedule_editor.own_legend_cool`,t)}</span
            >`:b}
      <span
        ><i class="swatch" style="--swatch:var(--secondary-text-color);--swatch-tint:0%"></i
        ><b
          >${D(r?`schedule_editor.no_block_off`:`schedule_editor.no_block_eco`,t)}</b
        >
        ${!r&&e.length?this._bandList(e,`eco`):``}</span
      >
      ${this._canEdit?v`<span class="lines">${D(`schedule_editor.keys_both`,t)}</span>`:b}
    </div>`}_ownTempKinds(){let e=!1,t=!1;for(let n of this._week)for(let r of n){if(Mr(r))continue;let n=jr(r);n.heat!==void 0||n.single!==void 0?e=!0:n.cool!==void 0&&(t=!0)}return{warm:e,cool:t}}_renderDayCard(e,t,n){let r=this.hass.language,i=this._dayNames(`long`),a=this._week[e],o=e===this._now.day,s=[{value:`add`,label:D(`schedule_editor.add_block`,r),icon:`mdi:plus`},{value:`copy`,label:D(`schedule_editor.copy_day`,r),icon:`mdi:content-copy`,disabled:a.length===0},{value:`clear`,label:D(`schedule_editor.clear_day`,r),icon:`mdi:eraser`,disabled:a.length===0}];return v`<rs-list-card .heading=${i[e]}>
      ${o?v`<span slot="header-extras" class="today-chip"
              >${D(`schedule_editor.today`,r)}</span
            >`:b}
      ${n?v`<rs-menu
              slot="header-end"
              .items=${s}
              .label=${D(`schedule_editor.day_actions`,r,{day:i[e]})}
              @menu-select=${t=>this._onDayAction(e,t.detail.value)}
            ></rs-menu>`:b}
      <div class="strip day-strip" aria-hidden="true">
        ${this._stripBlocks(a,o?this._now.minute:-1,n=>t(n,e))}
      </div>
      ${a.length===0?v`<div class="empty-day">${D(`schedule_editor.empty_day`,r)}</div>`:b}
      ${a.map((r,i)=>{let a=t(r,e);return v`<rs-list-row
          ?clickable=${n}
          ?chevron=${n}
          icon=${this._cover?`mdi:blinds`:Mr(r)?`mdi:sofa`:`mdi:thermometer`}
          icon-color=${a.color}
          .heading=${`${dr(r.start)}–${dr(r.end)}`}
          .value=${this._cover?this._positionText(r):this._tempText(r,!0)}
          data-day=${e}
          data-index=${i}
          @row-click=${t=>this._openBlock(e,i,t.currentTarget)}
        ></rs-list-row>`})}
      ${n?v`<rs-list-row
              clickable
              plain-icon
              variant="primary"
              icon="mdi:plus"
              .heading=${D(`schedule_editor.add_block`,r)}
              ?disabled=${!Tr(a)}
              @row-click=${t=>this._addBlock(e,t.currentTarget)}
            ></rs-list-row>`:b}
    </rs-list-card>`}_renderDeleteRow(e){let t=this.hass.language,n=e.filter(e=>e.id!==this.roomId);return v`<rs-list-card>
      <rs-list-row
        clickable
        variant="danger"
        icon="mdi:delete-outline"
        .heading=${D(`schedule_editor.delete`,t)}
        .secondary=${n.length?D(`schedule_editor.delete_sub_shared`,t,{rooms:n.map(e=>e.name).join(`, `)}):D(`schedule_editor.delete_sub`,t)}
        @row-click=${()=>{this._dialogError=``,this._dialog={kind:`delete`},this._fetchRooms().catch(()=>void 0)}}
      ></rs-list-row>
    </rs-list-card>`}_renderBlockEditor(e,t){let n=this._open,r=n?this._week[n.day]?.[n.index]:void 0;if(!n||!r)return b;let i=this.hass.language,a=this._dayNames(`long`),o=e[0],s=en(this.hass)?1:.5,c={heat:Pr(M(o?.comfort_heat??o?.comfort_temp??21,this.hass),s),cool:Pr(M(o?.comfort_cool??24,this.hass),s)},l=e.length?this._bandList(e,`comfort`):``,u=v`<rs-block-form
      .hass=${this.hass}
      .block=${r}
      .others=${this._week[n.day].filter((e,t)=>t!==n.index)}
      .sides=${du}
      .defaults=${c}
      .comfortText=${l}
      .nextDayName=${a[(n.day+1)%7]}
      .blockKey=${n.key}
      .cover=${this._cover}
      .gateOnly=${this._cover&&t.length>0&&t.every(e=>e.coverMode===`gate`)}
      @block-position=${this._onFormPosition}
      @block-times=${this._onFormTimes}
      @block-split=${this._onFormSplit}
      @block-temps=${this._onFormTemps}
      @block-delete=${()=>this._deleteBlock(n.day,n.index)}
      @block-done=${()=>this._closeBlock()}
    ></rs-block-form>`,d=`${dr(r.start)}–${dr(r.end)}`;return this._mobile?v`<rs-edit-dialog
        open
        sheet
        .heading=${`${a[n.day]} · ${d}`}
        @rs-dialog-closed=${()=>this._closeBlock()}
        >${u}</rs-edit-dialog
      >`:v`<div
      class="floating pop"
      role="dialog"
      aria-label=${`${a[n.day]} ${d}`}
      @keydown=${this._onPopKey}
    >
      <div class="pop-head">
        <div>
          <b>${a[n.day]}</b>
          <small>${d}</small>
        </div>
        <rs-icon-button
          size="sm"
          icon="mdi:close"
          .label=${D(`common.close`,i)}
          @click=${()=>this._closeBlock()}
        ></rs-icon-button>
      </div>
      ${u}
    </div>`}_placePopover(){let e=this.renderRoot.querySelector(`.pop`);if(!e||!this._open){this._removePopListeners();return}let t=this._grid?.blockElement(this._open.day,this._open.index);if(t&&(e.style.visibility=`hidden`,Pn(e),In(t,e),document.addEventListener(`pointerdown`,this._onDocPointer,!0),this._popResize??=new ResizeObserver(()=>this._onViewport(new Event(`resize`))),this._popResize.disconnect(),this._popResize.observe(e),window.addEventListener(`resize`,this._onViewport),document.addEventListener(`scroll`,this._onViewport,!0),this._focusedKey!==this._open.key)){this._focusedKey=this._open.key;let t=e.querySelector(`rs-block-form`);t?.updateComplete.then(()=>t.shadowRoot?.querySelector(`select`)?.focus())}}_removePopListeners(){document.removeEventListener(`pointerdown`,this._onDocPointer,!0),this._popResize?.disconnect(),window.removeEventListener(`resize`,this._onViewport),document.removeEventListener(`scroll`,this._onViewport,!0)}_onPopKey(e){e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),this._closeBlock())}_openBlock(e,t,n){this._returnFocus=n??null,this._open={day:e,index:t,key:`${e}:${t}:${++this._openSeq}`}}_closeBlock(e=!0){let t=this._open;if(Fn(this.renderRoot.querySelector(`.pop`)),this._removePopListeners(),this._open=null,!e||!t)return;let n=this._grid?.blockElement(t.day,t.index)??(this._returnFocus?.isConnected?this._returnFocus:null);this._returnFocus=null,this.updateComplete.then(()=>n?.focus())}_onName(e){this._name=e.target.value,this._scheduleSave()}_onGridChange(e){this._open&&(this._open.day!==e.detail.day||this._open.index!==e.detail.index)&&this._closeBlock(!1),this._change(e.detail.week),e.detail.created&&this.updateComplete.then(()=>this._grid?.blockElement(e.detail.day,e.detail.index)?.focus())}_onBlockOpen(e){let{day:t,index:n,anchor:r}=e.detail;this._open?.day===t&&this._open.index===n?this._closeBlock():this._openBlock(t,n,r)}_onFormTimes(e){let t=this._open;if(!t)return;let n=Cr(this._week,t.day,t.index,e.detail.start,e.detail.end);if(!n)return;let r=n[t.day].findIndex(t=>t.start===e.detail.start&&t.end===e.detail.end);this._open={...t,index:r},this._change(n)}_onFormSplit(e){let t=this._open;if(!t)return;let n=this.hass.language,r=this._dayNames(`long`),i=kr(this._week,t.day,t.index,e.detail.start,e.detail.endNextDay);i?(this._closeBlock(),this._withUndo(D(`schedule_editor.split_done`,n,{day:r[t.day],next:r[(t.day+1)%7]}),i,[t.day,(t.day+1)%7])):this._toast(D(`schedule_editor.split_blocked`,n,{day:r[(t.day+1)%7]}))}_onFormPosition(e){let t=this._open;if(!t)return;let n=this._week[t.day][t.index];if(!n)return;let r={start:n.start,end:n.end,data:Ir(n.data,e.detail.position)};this._change(this._week.map((e,n)=>n===t.day?e.map((e,n)=>n===t.index?r:e):e))}_onFormTemps(e){let t=this._open;if(!t)return;let n=this._week[t.day][t.index];if(!n)return;let r=Nr(n.data,e.detail.temps,du),i={start:n.start,end:n.end};r&&(i.data=r),this._change(this._week.map((e,n)=>n===t.day?e.map((e,n)=>n===t.index?i:e):e))}_deleteBlock(e,t){let n=this._week[e]?.[t];if(!n)return;let r=this.hass.language,i=this._dayNames(`short`),a=!!this._open;this._open=null,this._removePopListeners(),this._withUndo(D(`schedule_editor.block_deleted`,r,{day:i[e],range:`${dr(n.start)}–${dr(n.end)}`}),Er(this._week,e,t),[e]),this.updateComplete.then(()=>{let n=this._grid?.blockElement(e,Math.min(t,this._week[e].length-1))??null;n?n.focus():a&&this._returnFocus?.focus()})}_addBlock(e,t){let n=Tr(this._week[e]);if(!n){this._toast(D(`schedule_editor.day_full`,this.hass.language));return}let r=wr(this._week,e,n.start,n.end);r&&(this._change(r.week),this.updateComplete.then(()=>{let n=this._grid?.blockElement(e,r.index)??t??null;this._openBlock(e,r.index,n)}))}_onDayAction(e,t){let n=this.hass.language,r=this._dayNames(`long`);t===`add`?this._addBlock(e):t===`copy`?this._dialog={kind:`copy`,day:e,targets:[]}:t===`clear`&&this._withUndo(D(`schedule_editor.day_cleared`,n,{day:r[e]}),Dr(this._week,e),[e])}_withUndo(e,t,n){let r=this._week;this._change(t);let i=this._week,a=(e,t)=>JSON.stringify(e??[])===JSON.stringify(t??[]);this._toast(e,()=>{this.isConnected&&(n.every(e=>a(this._week[e],i[e]))?this._change(this._week.map((e,t)=>n.includes(t)?r[t]:e)):this._toast(D(`schedule_editor.undo_stale`,this.hass.language)))})}_toast(e,t){$i(this,e,this.hass.language,t)}_renderDialog(e,t){let n=this._dialog;return n?n.kind===`copy`?this._renderCopyDialog(n,t):this._renderDeleteDialog(e):b}_renderCopyDialog(e,t){let n=this.hass.language,r=this._dayNames(`long`),i=t=>{this._dialog={...e,targets:t.filter(t=>t!==e.day)}},a=(t,n)=>i(n?[...e.targets,t]:e.targets.filter(e=>e!==t)),o=e.targets.length;return v`<rs-edit-dialog
      open
      icon="mdi:content-copy"
      .heading=${D(`schedule_editor.copy_title`,n,{day:r[e.day]})}
      @rs-dialog-closed=${()=>this._dialog=null}
    >
      <div class="confirm">
        <p class="muted">${D(`schedule_editor.copy_body`,n,{day:r[e.day]})}</p>
        <div class="presets">
          <button type="button" @click=${()=>i(Ur.weekdays)}>
            ${D(`schedule_editor.weekdays`,n)}
          </button>
          <button type="button" @click=${()=>i(Ur.weekend)}>
            ${D(`schedule_editor.weekend`,n)}
          </button>
          <button type="button" @click=${()=>i(Ur.all)}>
            ${D(`schedule_editor.all_days`,n)}
          </button>
        </div>
        ${r.map((r,i)=>{let o=this._week[i];return i===e.day?v`<div class="day-check source">
              <ha-icon icon="mdi:content-copy" aria-hidden="true"></ha-icon>
              <span>${r}<small>${D(`schedule_editor.copy_source`,n)}</small></span>
              <span class="strip" aria-hidden="true"
                >${this._stripBlocks(o,-1,e=>t(e,i))}</span
              >
            </div>`:v`<label class="day-check">
            <input
              type="checkbox"
              .checked=${e.targets.includes(i)}
              @change=${e=>a(i,e.target.checked)}
            />
            <span
              >${r}<small
                >${o.length?D(o.length===1?`schedule_editor.copy_replaces_one`:`schedule_editor.copy_replaces`,n,{count:o.length}):D(`schedule_editor.empty_day`,n)}</small
              ></span
            >
            <span class="strip" aria-hidden="true"
              >${this._stripBlocks(o,-1,e=>t(e,i))}</span
            >
          </label>`})}
        <div class="actions">
          <ha-button appearance="plain" @click=${()=>this._dialog=null}
            >${D(`detail.cancel`,n)}</ha-button
          >
          <ha-button ?disabled=${o===0} @click=${()=>this._confirmCopy(e)}
            >${D(`schedule_editor.copy_confirm`,n)}</ha-button
          >
        </div>
      </div>
    </rs-edit-dialog>`}_confirmCopy(e){let t=this.hass.language,n=this._dayNames(`long`);this._dialog=null,this._withUndo(D(e.targets.length===1?`schedule_editor.copied_one`:`schedule_editor.copied`,t,{day:n[e.day],count:e.targets.length}),Or(this._week,e.day,e.targets),e.targets)}_deleteEffects(e){let t=[],n=[],r=[],i=[];for(let a of e){let e=(this._cover?a.config.cover_schedules:a.config.schedules)??[],o=e.findIndex(e=>e.entity_id===this.entityId),s=e.filter(e=>e.entity_id!==this.entityId);if(s.length===0)t.push(a.name);else if(this._cover?a.config.cover_schedule_selector_entity:a.config.schedule_selector_entity)o<e.length-1?r.push(a.name):i.push(a.name);else if(o===0){let e=s[0].entity_id;n.push({room:a.name,name:this.hass.states[e]?.attributes?.friendly_name||e})}}return{comfort:t,next:n,shifted:r,selectorLast:i}}_renderDeleteDialog(e){let t=this.hass.language,n=e.find(e=>e.id===this.roomId),r=this._deleteEffects(e),i=e=>e.join(`, `);return v`<rs-confirm-dialog
      open
      icon="mdi:delete-outline"
      .heading=${D(`schedule_editor.delete_title`,t)}
      .message=${`${D(`schedule_editor.delete_body`,t,{name:this._name})}${e.length?` ${D(`schedule_editor.delete_body_rooms`,t,{rooms:i(e.map(e=>e.name))})}`:``}`}
      .confirmLabel=${D(`schedule_editor.delete_confirm`,t)}
      .busy=${this._busy}
      .error=${this._dialogError}
      @cancel=${()=>this._dialog=null}
      @confirm=${()=>this._delete()}
    >
      ${r.comfort.length?v`<p>
              ${D(this._cover?`schedule_editor.delete_effect_cover_none`:`schedule_editor.delete_effect_comfort`,t,{rooms:i(r.comfort)})}
            </p>`:b}
      ${r.next.map(e=>v`<p>
            ${D(`schedule_editor.delete_effect_next`,t,{room:e.room,name:e.name})}
          </p>`)}
      ${r.shifted.length?v`<p>
              ${D(`schedule_editor.delete_selector_note`,t,{rooms:i(r.shifted)})}
            </p>`:b}
      ${r.selectorLast.length?v`<p>
              ${D(this._cover?`schedule_editor.delete_selector_last_cover`:`schedule_editor.delete_selector_last`,t,{rooms:i(r.selectorLast)})}
            </p>`:b}
      ${n&&e.length>1?v`<p>
              ${D(`schedule_editor.delete_only_here_hint`,t,{room:n.name})}
            </p>`:b}
      ${n?v`<ha-button
              slot="extra"
              appearance="plain"
              ?disabled=${this._busy}
              @click=${this._removeFromRoom}
              >${D(`schedule_editor.remove_here`,t,{room:n.name})}</ha-button
            >`:b}
    </rs-confirm-dialog>`}async _dropFromRoom(e,t=[`climate`,`cover`]){let n={};t.includes(`climate`)&&this._uses(e.schedules)&&(n.schedules=(e.schedules??[]).filter(e=>e.entity_id!==this.entityId)),t.includes(`cover`)&&this._uses(e.cover_schedules)&&(n.cover_schedules=(e.cover_schedules??[]).filter(e=>e.entity_id!==this.entityId)),Object.keys(n).length&&await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e.area_id,...n})}async _delete(){let e=this._loaded?.itemId;if(e){this._busy=!0,this._dialogError=``,this._deleting=!0,this._timer&&clearTimeout(this._timer),this._timer=void 0;try{for(;this._saving;)await this._saving;let t=await this._fetchRooms();for(let e of Object.values(t))await this._dropFromRoom(e);await ni(this.hass,e),this._savedJson=this._payloadJson(),this._dialog=null,this._closed()}catch(e){this._deleting=!1,this._scheduleSave(),this._dialogError=B(e,D(`error.unknown`,this.hass.language),this.hass.language)}finally{this._busy=!1}}}_closed(){this.dispatchEvent(new CustomEvent(`schedule-closed`,{bubbles:!0,composed:!0}))}};I([w({attribute:!1})],Q.prototype,`hass`,void 0),I([w({type:String})],Q.prototype,`entityId`,void 0),I([w({type:String})],Q.prototype,`roomId`,void 0),I([w({attribute:!1})],Q.prototype,`rooms`,void 0),I([w({type:String})],Q.prototype,`kind`,void 0),I([w({type:String})],Q.prototype,`scheduleOffAction`,void 0),I([T()],Q.prototype,`_loaded`,void 0),I([T()],Q.prototype,`_loadError`,void 0),I([T()],Q.prototype,`_missing`,void 0),I([T()],Q.prototype,`_week`,void 0),I([T()],Q.prototype,`_name`,void 0),I([T()],Q.prototype,`_mobile`,void 0),I([T()],Q.prototype,`_open`,void 0),I([T()],Q.prototype,`_dialog`,void 0),I([T()],Q.prototype,`_now`,void 0),I([T()],Q.prototype,`_saveError`,void 0),I([T()],Q.prototype,`_conflict`,void 0),I([T()],Q.prototype,`_busy`,void 0),I([T()],Q.prototype,`_dialogError`,void 0),I([lt(`rs-week-grid`)],Q.prototype,`_grid`,void 0),I([T()],Q.prototype,`_freshRooms`,void 0),Q=I([C(`rs-schedule-editor`)],Q),S(),E(),L();var fu=class extends x{constructor(...e){super(...e),this.rooms={},this._creating=!1,this._createKind=`climate`}_items(){let e=this.hass.language,t=e=>this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e;return Object.keys(this.hass.states).filter(e=>e.startsWith(`schedule.`)).map(e=>{let n=t=>(t??[]).some(t=>t.entity_id===e),r=Object.values(this.rooms);return{entityId:e,name:this.hass.states[e].attributes?.friendly_name||e,rooms:r.filter(e=>n(e.schedules)).map(e=>t(e.area_id)),coverRooms:r.filter(e=>n(e.cover_schedules)).map(e=>t(e.area_id))}}).sort((t,n)=>t.name.localeCompare(n.name,e))}render(){let e=this.hass.language,t=this._items(),n=t.filter(e=>e.coverRooms.length&&!e.rooms.length),r=t.filter(e=>!n.includes(e));return v`
      <rs-list-card .heading=${D(`schedules.rooms_title`,e)}>
        ${r.length?r.map(e=>this._renderRow(e,!1)):v`<p class="empty">${D(`schedules.empty`,e)}</p>`}
        ${Jr(this.hass)?this._renderCreate():b}
      </rs-list-card>
      ${n.length?v`<rs-list-card .heading=${D(`schedules.covers_title`,e)}>
              ${n.map(e=>this._renderRow(e,!0))}
            </rs-list-card>`:b}
      <p class="note">${D(`schedules.note`,e)}</p>
    `}_renderRow(e,t){let n=this.hass.language,r=Yn(this.rooms,e.entityId,t?`cover`:`climate`,Xn(this.rooms,this.hass.areas),n),i=this.hass.states[e.entityId]?.state===`on`;return v`<rs-list-row
      clickable
      chevron
      wrap
      icon=${t?`mdi:blinds`:`mdi:calendar-clock`}
      icon-label=${D(`detail.more_info`,n)}
      .iconColor=${i?`var(--primary-color)`:``}
      .heading=${e.name}
      .secondary=${[r||D(`schedules.unused`,n),this._stateText(e.entityId)].filter(Boolean).join(` · `)}
      @row-click=${()=>this._open(e.entityId,t?`cover`:e.rooms.length?`climate`:``)}
      @icon-click=${()=>this._moreInfo(e.entityId)}
    ></rs-list-row>`}_stateText(e){let t=this.hass.language,n=this.hass.states[e];if(!n||n.state!==`on`&&n.state!==`off`)return``;let r=n.state===`on`,i=Date.parse(String(n.attributes?.next_event??``));if(!Number.isFinite(i))return D(r?`schedules.on`:`schedules.off`,t);let a=Xo(this.hass),o=ns(i,Date.now(),a)?is(i,a):new Intl.DateTimeFormat(O,{weekday:`short`,hour:`2-digit`,minute:`2-digit`,timeZone:a}).format(i);return D(r?`schedules.on_until`:`schedules.off_until`,t,{time:o})}_renderCreate(){let e=this.hass.language;return this._creating?v`<div class="create">
      <span class="kind-label">${D(`schedules.kind_label`,e)}</span>
      <rs-segmented
        wrap
        .label=${D(`schedules.kind_label`,e)}
        .options=${[{value:`climate`,label:D(`schedules.kind_climate`,e),icon:`mdi:thermometer`},{value:`cover`,label:D(`schedules.kind_cover`,e),icon:`mdi:blinds`}]}
        .value=${this._createKind}
        @value-changed=${e=>this._createKind=e.detail.value===`cover`?`cover`:`climate`}
      ></rs-segmented>
      <rs-schedule-create
        .hass=${this.hass}
        .kind=${this._createKind}
        @create-cancelled=${()=>this._creating=!1}
        @schedule-created=${e=>{this._creating=!1,this._open(e.detail.entityId,e.detail.kind)}}
      ></rs-schedule-create>
    </div>`:v`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${D(`schedule_editor.create`,e)}
        @row-click=${()=>this._creating=!0}
      ></rs-list-row>`}_open(e,t){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e,areaId:``,kind:t},bubbles:!0,composed:!0}))}_moreInfo(e){qn(this,e)}static{this.styles=[F,l`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-4);
        max-width: 760px;
        margin: 0 auto;
      }
      .empty {
        margin: 0;
        padding: var(--rs-space-2) var(--rs-space-4) var(--rs-space-3);
        color: var(--secondary-text-color);
        font-size: var(--rs-font-md);
      }
      .create {
        display: flex;
        flex-direction: column;
        gap: var(--rs-space-2);
        padding: var(--rs-space-2) var(--rs-space-4) 0;
      }
      .kind-label {
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .note {
        margin: 0;
        padding: 0 var(--rs-space-1);
        font-size: 13px;
        line-height: 1.5;
        color: var(--secondary-text-color);
      }
    `]}};I([w({attribute:!1})],fu.prototype,`hass`,void 0),I([w({attribute:!1})],fu.prototype,`rooms`,void 0),I([T()],fu.prototype,`_creating`,void 0),I([T()],fu.prototype,`_createKind`,void 0),fu=I([C(`rs-schedule-overview`)],fu),S(),E(),L();var pu=900,mu=new Set([`INPUT`,`TEXTAREA`,`SELECT`,`HA-SELECT`,`HA-COMBO-BOX`,`HA-ENTITY-PICKER`,`HA-TEXTFIELD`,`VAADIN-COMBO-BOX`,`VAADIN-COMBO-BOX-OVERLAY`,`MWC-LIST`,`HA-LIST-ITEM`]),$=class extends x{constructor(...e){super(...e),this.narrow=!1,this.route={path:``},this.panel={},this._activeTab=`areas`,this._rooms={},this._roomsWithoutArea=[],this._zoneGraph={},this._boundaryFlow={},this._roomsLoaded=!1,this._roomsError=``,this._selectedAreaId=null,this._scheduleEntity=null,this._scheduleRoom=``,this._scheduleKind=``,this._scheduleOffAction=`eco`,this._roomFromAnalytics=!1,this._analyticsRoom=``,this._activityRoom=``,this._vacationActive=!1,this._vacationTemp=null,this._vacationUntil=null,this._hiddenRooms=[],this._outdoorTemp=null,this._controlMode=`rhc`,this._climateControlActive=!0,this._presenceEnabled=!1,this._touEnabled=!1,this._activityEnabled=!1,this._touRules=[],this._compressorGroups=[],this._touLimits=gt,this._touExtraTiers=[],this._touTierInfo=null,this._valveProtectionEnabled=!1,this._sensorFrozenCheckEnabled=!1,this._sensorAutoCalibrateEnabled=!0,this._coilDryEnabled=!1,this._coilDryMinutes=20,this._coilDryMode=`fan_only`,this._coilDryFanMode=`low`,this._savings=null,this._anyoneHome=!0,this._presencePersons=[],this._presenceAwayAction=`eco`,this._saveStatus=`idle`,this._roomOrder=[],this._groupByFloor=!1,this._editing=!1,this._elementsLoaded=!1,this._settingsCategory=``,this._wide=window.innerWidth>=pu,this._roomsFetchId=0,this._roomsAppliedId=0,this._routeApplied=!1,this._areaInfosCache=[],this._layoutEpoch=0,this._layoutSaves=0,this._onBackFromSettingsPage=()=>{this._settingsCategory=``,this._navigateBack(`/settings`)},this._onSettingsKey=e=>{e.key===`Escape`&&!e.defaultPrevented&&this._settingsSubpage()&&(e.composedPath().some(e=>e instanceof HTMLElement&&(mu.has(e.tagName)||e.getAttribute(`role`)===`combobox`||e.getAttribute(`role`)===`listbox`))||this._onBackFromSettingsPage())},this._onBackFromSchedule=async()=>{let e=await this.renderRoot.querySelector(`rs-schedule-editor`)?.flush();e&&$i(this,e,this.hass.language),await this._onScheduleClosed()},this._onScheduleClosed=async()=>{let e=this._scheduleRoom;await this._loadRooms(),this._scheduleEntity=null,this._scheduleRoom=``,e&&this.hass?.areas?.[e]?(this._activeTab=`areas`,this._selectedAreaId=e,this._navigateBack(`/room/${e}`)):(this._activeTab=`schedules`,this._navigateBack(`/schedules`))},this._startEditing=()=>{this._editing=!0,window.addEventListener(`keydown`,this._onEditKey)},this._stopEditing=()=>{this._editing=!1,window.removeEventListener(`keydown`,this._onEditKey)},this._onEditKey=e=>{e.key===`Escape`&&this._isEditing()&&!e.defaultPrevented&&this._stopEditing()},this._onSaveStatus=e=>{e.stopPropagation(),this._saveStatusTimeout&&clearTimeout(this._saveStatusTimeout),this._saveStatus=e.detail.status,e.detail.status===`saved`&&(this._saveStatusTimeout=setTimeout(()=>{this._saveStatus=`idle`},2e3))}}static{this.styles=[F,l`
      :host {
        display: block;
        font-family: var(--primary-font-family, Roboto, sans-serif);
        color: var(--primary-text-color);
        background: var(--primary-background-color);
        min-height: 100vh;

        /* Round the corners of all MDC-based inputs (ha-textfield, ha-select,
         ha-entity-picker, ha-combo-box) to match the rest of the design.
         The bottom corners are rounded via inputStyles in each component. */
        --mdc-shape-small: 8px;
        --mdc-shape-medium: 8px;
        --md-filled-text-field-container-shape: 8px;
        --md-outlined-text-field-container-shape: 8px;
      }

      .toolbar {
        display: flex;
        align-items: center;
        height: 56px;
        padding: 0 12px;
        font-size: 20px;
        background-color: var(--app-header-background-color, var(--primary-background-color));
        color: var(--app-header-text-color, var(--primary-text-color));
        border-bottom: 1px solid var(--divider-color);
        box-sizing: border-box;
        position: sticky;
        top: 0;
        z-index: 4;
      }

      .toolbar .title {
        margin-left: 4px;
        font-weight: 400;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        flex: 1;
      }

      .save-indicator {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        font-weight: 400;
        margin-right: 8px;
        opacity: 1;
        transition: opacity 0.3s ease;
      }

      .save-indicator.fade-out {
        opacity: 0;
      }

      .save-indicator ha-icon {
        --mdc-icon-size: 18px;
      }

      .save-indicator.saving {
        color: var(--primary-color);
      }

      .save-indicator.saved {
        color: var(--rs-ok-text);
      }

      .save-indicator.error {
        color: var(--rs-err-text);
      }

      .tabs {
        display: flex;
        gap: 0;
        border-bottom: 1px solid var(--divider-color);
        padding: 0 16px;
        background: var(--primary-background-color);
        position: sticky;
        top: 56px;
        z-index: 3;
      }

      .tab {
        padding: 12px 24px;
        cursor: pointer;
        border: none;
        background: none;
        color: var(--secondary-text-color);
        font-size: 14px;
        font-weight: 500;
        border-bottom: 2px solid transparent;
        transition:
          color 0.2s ease,
          border-color 0.2s ease;
        font-family: inherit;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        min-height: var(--rs-touch);
        box-sizing: border-box;
      }

      .tab:hover {
        color: var(--primary-text-color);
      }

      .tab:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
      }

      .tab[aria-current="page"] {
        color: var(--primary-color);
        border-bottom-color: var(--primary-color);
      }

      .content {
        padding: 24px;
        max-width: 1200px;
        margin: 0 auto;
        box-sizing: border-box;
      }

      .content.wide {
        max-width: 1600px;
      }

      .credit {
        padding: 0 24px 20px;
        max-width: 1200px;
        margin: 0 auto;
        box-sizing: border-box;
        font-size: var(--rs-font-xs, 12px);
        color: var(--secondary-text-color);
        text-align: center;
      }

      @media (max-width: 600px) {
        .content {
          padding: 16px;
        }
        .tabs {
          padding: 0 4px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .tab {
          flex: 1 0 auto;
          justify-content: center;
          padding: 12px 10px;
        }
      }

      .loading {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 80px 16px;
        color: var(--secondary-text-color);
        font-size: 14px;
      }

      .toolbar.editing {
        background-color: var(--secondary-background-color, var(--app-header-background-color));
      }

      .toolbar rs-icon-button {
        color: var(--app-header-text-color, var(--primary-text-color));
      }

      .toolbar .done {
        margin-right: 4px;
      }

      .load-error {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--rs-space-3);
        padding: 80px 16px;
        text-align: center;
        color: var(--secondary-text-color);
        font-size: var(--rs-font-md);
      }

      .load-error p {
        margin: 0;
      }
    `]}connectedCallback(){super.connectedCallback(),Za().then(()=>{this._elementsLoaded=!0}),this._loadRooms(),this._refreshInterval=setInterval(()=>this._loadRooms(),5e3),this.addEventListener(`save-status`,this._onSaveStatus),window.addEventListener(`keydown`,this._onSettingsKey),this._editing&&window.addEventListener(`keydown`,this._onEditKey),this._resizeObserver??=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0;t>0&&(this._wide=t>=pu)}),this._resizeObserver.observe(this),this._routeApplied||=(this._applyRoute(),!0),this._boundVisibilityHandler||(this._boundVisibilityHandler=()=>{document.hidden||(this.isConnected?(this._loadRooms(),this.requestUpdate()):window.location.reload())},document.addEventListener(`visibilitychange`,this._boundVisibilityHandler))}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0),this._saveStatusTimeout&&clearTimeout(this._saveStatusTimeout),this.removeEventListener(`save-status`,this._onSaveStatus),window.removeEventListener(`keydown`,this._onEditKey),window.removeEventListener(`keydown`,this._onSettingsKey),this._resizeObserver?.disconnect(),this._boundConnectionReady&&=(this.hass?.connection?.removeEventListener(`ready`,this._boundConnectionReady),void 0)}render(){if(!this._elementsLoaded||!this.hass)return v``;let e=this.hass.language,t=!!this._scheduleEntity,n=!!this._selectedAreaId||t,r=n?this.hass?.areas?.[this._selectedAreaId]:null,i={areas:D(`panel.tab.rooms`,e),analytics:D(`tabs.analytics`,e),activity:D(`panel.tab.activity`,e),schedules:D(`panel.tab.schedules`,e),settings:D(`panel.tab.settings`,e),map:D(`panel.tab.map`,e)};if(this._isEditing())return v`
        <div class="toolbar editing">
          <rs-icon-button
            icon="mdi:close"
            .label=${D(`panel.edit.close`,e)}
            @click=${this._stopEditing}
          ></rs-icon-button>
          <div class="title">${D(`panel.edit_rooms`,e)}</div>
          ${this._renderSaveIndicator()}
          <ha-button class="done" @click=${this._stopEditing}
            >${D(`panel.edit.done`,e)}</ha-button
          >
        </div>
        <div class="content">${this._renderTab()}</div>
      `;let a=this._settingsSubpage(),o=D(`panel.title`,e);return t?o=this.hass.states[this._scheduleEntity]?.attributes?.friendly_name||this._scheduleEntity:n?o=this._rooms[this._selectedAreaId]?.display_name||r?.name||``:a&&(o=D(co(a).title,e)),v`
      <div class="toolbar">
        ${n?v`<rs-icon-button
                icon="mdi:arrow-left"
                .label=${D(t?this._scheduleRoom?`room.back_to_room`:`schedules.back`:this._roomFromAnalytics?`room.back_to_analytics`:`room.back`,e)}
                @click=${t?this._onBackFromSchedule:this._onBackFromDetail}
              ></rs-icon-button>`:a?v`<rs-icon-button
                  icon="mdi:arrow-left"
                  .label=${D(`settings.back`,e)}
                  @click=${this._onBackFromSettingsPage}
                ></rs-icon-button>`:v`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`}
        <div class="title">${o}</div>
        ${this._renderSaveIndicator()}
        ${!n&&this._activeTab===`areas`&&this._roomsLoaded?v`<rs-icon-button
                icon="mdi:pencil"
                .label=${D(`panel.edit_rooms`,e)}
                @click=${this._startEditing}
              ></rs-icon-button>`:b}
        ${n&&!t&&this._rooms[this._selectedAreaId]?v`<rs-icon-button
                icon="mdi:chart-line"
                .label=${D(`detail.analytics`,e)}
                @click=${this._onGoToAnalytics}
              ></rs-icon-button>`:b}
        ${!n&&this._activeTab===`analytics`&&this._analyticsRoom?v`<rs-icon-button
                icon="mdi:thermometer"
                .label=${D(`detail.open_room`,e)}
                @click=${this._onGoToRoomFromAnalytics}
              ></rs-icon-button>`:b}
      </div>

      ${!n&&!a?v`
              <nav class="tabs" aria-label=${D(`panel.title`,e)}>
                ${Object.keys(i).map(e=>v`
                    <a
                      class="tab"
                      href=${e===`areas`?`/thermalaccountant`:`/thermalaccountant/${e}`}
                      aria-current=${this._activeTab===e?`page`:b}
                      @click=${t=>{t.button!==0||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||(t.preventDefault(),this._onTabClicked(e))}}
                    >
                      ${i[e]}
                    </a>
                  `)}
              </nav>
            `:b}

      <div class="content ${this._activeTab===`map`?`wide`:``}">${this._renderTab()}</div>
      <footer class="credit">${D(`panel.credit`,e)}</footer>
    `}_renderTab(){if(this._scheduleEntity&&this._roomsLoaded)return v`<rs-schedule-editor
        .hass=${this.hass}
        .entityId=${this._scheduleEntity}
        .roomId=${this._scheduleRoom}
        .kind=${this._scheduleKind}
        .rooms=${this._rooms}
        .scheduleOffAction=${this._scheduleOffAction}
        @schedule-closed=${this._onScheduleClosed}
      ></rs-schedule-editor>`;switch(this._activeTab){case`areas`:return this._renderAreas();case`analytics`:return v`<rs-analytics
          .hass=${this.hass}
          .rooms=${this._rooms}
          .initialRoom=${this._analyticsRoom}
          .controlMode=${this._controlMode}
          @room-selected=${this._onAnalyticsRoomSelected}
        ></rs-analytics>`;case`activity`:return v`<rs-activity
          .hass=${this.hass}
          .rooms=${this._rooms}
          .enabled=${this._activityEnabled}
          .initialRoom=${this._activityRoom}
          @room-selected=${this._onActivityRoomSelected}
        ></rs-activity>`;case`schedules`:return this._roomsLoaded?v`<rs-schedule-overview
              .hass=${this.hass}
              .rooms=${this._rooms}
              @open-schedule-editor=${this._onOpenScheduleEditor}
            ></rs-schedule-overview>`:this._renderAreas();case`settings`:return this._renderSettings();case`map`:return v`<rs-house-map
          .hass=${this.hass}
          .rooms=${this._rooms}
          .outdoorTemp=${this._outdoorTemp}
          .boundaryFlow=${this._boundaryFlow}
          @room-selected=${this._onMapRoomSelected}
          @room-created=${this._onMapRoomCreated}
        ></rs-house-map>`;default:return b}}_renderAreas(){if(!this._roomsLoaded&&this._roomsError){let e=this.hass.language;return v`<div class="load-error" role="alert">
        <p>${D(`panel.load_error`,e,{error:this._roomsError})}</p>
        <ha-button @click=${()=>this._loadRooms()}>${D(`common.retry`,e)}</ha-button>
      </div>`}if(!this._roomsLoaded)return v`<div class="loading">${D(`panel.loading`,this.hass.language)}</div>`;if(this._selectedAreaId){let e=this.hass?.areas?.[this._selectedAreaId];if(e){let t=this._rooms[this._selectedAreaId]??null;return v`
          <rs-room-detail
            .area=${e}
            .config=${t}
            .rooms=${this._rooms}
            .zoneTemps=${this._zoneGraph}
            .hass=${this.hass}
            .presenceEnabled=${this._presenceEnabled}
            .priceConfigured=${this._touEnabled}
            .touEnabled=${this._touEnabled}
            .touRules=${this._touRules}
            .compressorGroups=${this._compressorGroups}
            .touLimits=${this._touLimits}
            .extraTiers=${this._touExtraTiers}
            .presencePersons=${this._presencePersons}
            .climateControlActive=${this._climateControlActive}
            .sensorFrozenCheckEnabled=${this._sensorFrozenCheckEnabled}
            .sensorAutoCalibrateEnabled=${this._sensorAutoCalibrateEnabled}
            .scheduleOffAction=${this._scheduleOffAction}
            .presenceAwayAction=${this._presenceAwayAction}
            .valveProtectionEnabled=${this._valveProtectionEnabled}
            .controlMode=${this._controlMode}
            .coilDryEnabled=${this._coilDryEnabled}
            .coilDryMinutes=${this._coilDryMinutes}
            .coilDryMode=${this._coilDryMode}
            .coilDryFanMode=${this._coilDryFanMode}
            .outdoorTemp=${this._outdoorTemp}
            .vacationActive=${this._vacationActive}
            .vacationUntil=${this._vacationUntil}
            @room-updated=${this._onRoomUpdated}
            @room-deleted=${this._onRoomDeleted}
            @open-analytics=${this._onGoToAnalytics}
            @open-settings=${this._onOpenSettings}
            @open-schedule-editor=${this._onOpenScheduleEditor}
          ></rs-room-detail>
        `}this._selectedAreaId=null}let e={hass:this.hass,infos:this._areaInfosCache,hiddenRooms:this._hiddenRooms,groupByFloor:this._groupByFloor,controlMode:this._controlMode,climateControlActive:this._climateControlActive};if(this._isEditing())return v`<rs-dashboard-edit
        .hass=${e.hass}
        .infos=${e.infos}
        .hiddenRooms=${e.hiddenRooms}
        .groupByFloor=${e.groupByFloor}
        .controlMode=${e.controlMode}
        .climateControlActive=${e.climateControlActive}
        @room-order-changed=${this._onRoomOrderChanged}
        @room-hidden-changed=${this._onRoomHiddenChanged}
        @group-by-floor-changed=${this._onGroupByFloorChanged}
        @area-selected=${this._onAreaSelected}
      ></rs-dashboard-edit>`;let t={vacationActive:this._vacationActive,vacationUntil:this._vacationUntil,presenceEnabled:this._presenceEnabled,anyoneHome:this._anyoneHome,outdoorTemp:this._outdoorTemp,touLevel:this._touLevel()};return v`<rs-dashboard
      .hass=${e.hass}
      .infos=${e.infos}
      .hiddenRooms=${e.hiddenRooms}
      .groupByFloor=${e.groupByFloor}
      .controlMode=${e.controlMode}
      .climateControlActive=${e.climateControlActive}
      .summary=${t}
      .savings=${this._savings}
      @area-selected=${this._onAreaSelected}
      @room-updated=${this._onRoomUpdated}
      @edit-requested=${this._startEditing}
    ></rs-dashboard>`}_touLevel(){let e=this._touTierInfo?.current?.tier;return e===`peak`?`expensive`:e===`mid`?`normal`:e===`off`||e===`ultra_low`?`cheap`:null}_renderSettings(){return v`<rs-settings
      .hass=${this.hass}
      .rooms=${this._rooms}
      .roomsWithoutArea=${this._roomsWithoutArea}
      .touTierInfo=${this._touTierInfo}
      .category=${this._settingsCategory}
      .wide=${this._wide}
      @settings-category-changed=${this._onSettingsCategoryChanged}
    ></rs-settings>`}_settingsSubpage(){return this._activeTab!==`settings`||this._selectedAreaId||this._wide?``:lo(this._settingsCategory,this._roomsWithoutArea.length>0,!1)}_onSettingsCategoryChanged(e){this._settingsCategory=e.detail.category,this._navigate(this._settingsCategory?`/settings/${this._settingsCategory}`:`/settings`,{replace:this._wide})}_onOpenSettings(e){this._selectedAreaId=null,this._activeTab=`settings`,this._settingsCategory=e.detail.category,this._navigate(`/settings/${this._settingsCategory}`)}async _loadRooms(){if(!this.hass)return;let e=this._layoutEpoch,t=++this._roomsFetchId;try{let n=await this.hass.callWS({type:`thermalaccountant/rooms/list`});if(t<this._roomsAppliedId)return;this._roomsAppliedId=t,Et(n.server_time),this._rooms=n.rooms,this._roomsWithoutArea=n.rooms_without_area??[],this._zoneGraph=Object.fromEntries(Object.entries(n.zone_graph?.zones??{}).map(([e,t])=>[e,t.temp]));let r={};for(let[e,t]of Object.entries(n.zone_graph?.rooms??{}))for(let n of t){if(!n.other)continue;let t={g_wk:n.g_wk,flux_w:n.flux_w??null};r[`${e}|${n.other}|${n.kind}|${n.state}`]=t,r[`${e}|${n.other}`]=t}this._boundaryFlow=r,this._vacationActive=n.vacation_active??!1,this._vacationTemp=n.vacation_temp??null,this._vacationUntil=n.vacation_until??null,e===this._layoutEpoch&&this._layoutSaves===0&&(this._hiddenRooms=n.hidden_rooms??[],this._roomOrder=n.room_order??[],this._groupByFloor=n.group_by_floor??!1),this._outdoorTemp=n.outdoor_temp??null,this._controlMode=n.control_mode??`rhc`,this._climateControlActive=n.climate_control_active??!0,this._presenceEnabled=n.presence_enabled??!1,this._touEnabled=n.tou_enabled??!1,this._activityEnabled=n.activity_log_enabled??!1,this._touRules=n.tou_rules??[],this._compressorGroups=n.compressor_groups??[],this._touLimits=n.tou_limits??gt,this._touExtraTiers=n.tou_extra_tiers??[],this._touTierInfo=n.tou_tier_info??null,this._valveProtectionEnabled=n.valve_protection_enabled??!1,this._sensorFrozenCheckEnabled=n.sensor_frozen_check_enabled??!1,this._sensorAutoCalibrateEnabled=n.sensor_auto_calibrate_enabled??!0,this._coilDryEnabled=n.coil_dry_enabled??!1,this._coilDryMinutes=n.coil_dry_minutes??20,this._coilDryMode=n.coil_dry_mode??`fan_only`,this._coilDryFanMode=n.coil_dry_fan_mode??`low`,this._anyoneHome=n.anyone_home??!0,this._presencePersons=n.presence_persons??[],this._presenceAwayAction=n.presence_away_action??`eco`,this._scheduleOffAction=n.schedule_off_action??`eco`,this._savings=n.savings??null,this._roomsLoaded=!0,this._roomsError=``}catch(e){if(console.debug(`[ThermalAccountant] loadRooms:`,e),!this._roomsLoaded){let t=this.hass.language;this._roomsError=B(e,D(`error.unknown`,t),t)}}}_onOpenScheduleEditor(e){this._scheduleEntity=e.detail.entityId,this._scheduleRoom=e.detail.areaId,this._scheduleKind=e.detail.kind??``,this._selectedAreaId=null,e.detail.areaId||(this._activeTab=`schedules`);let t=new URLSearchParams;e.detail.areaId&&t.set(`room`,e.detail.areaId),this._scheduleKind&&t.set(`kind`,this._scheduleKind);let n=t.toString();this._navigate(`/schedule/${encodeURIComponent(e.detail.entityId)}${n?`?${n}`:``}`)}_onBackFromDetail(){let e=this._selectedAreaId;this._selectedAreaId=null,this._roomFromAnalytics&&e?(this._roomFromAnalytics=!1,this._analyticsRoom=e,this._activeTab=`analytics`,this._navigateBack(`/analytics/${e}`)):this._navigateBack(``)}_onRoomDeleted(){this._selectedAreaId=null,this._navigateBack(``),this._loadRooms()}_onTabClicked(e){this._stopEditing(),this._roomFromAnalytics=!1,this._activeTab=e,this._selectedAreaId=null,this._scheduleEntity=null,this._settingsCategory=``,e===`areas`?this._navigate(``):this._navigate(`/${e}`)}_onMapRoomSelected(e){this._onAreaSelected(e)}_onMapRoomCreated(){this._loadRooms()}_onAreaSelected(e){this._stopEditing(),this._roomFromAnalytics=!1,this._selectedAreaId=e.detail.areaId,this._navigate(`/room/${e.detail.areaId}`)}_onGoToAnalytics(){this._selectedAreaId&&(this._analyticsRoom=this._selectedAreaId,this._selectedAreaId=null,this._activeTab=`analytics`,this._navigate(`/analytics/${this._analyticsRoom}`))}_onGoToRoomFromAnalytics(){this._analyticsRoom&&(this._selectedAreaId=this._analyticsRoom,this._activeTab=`areas`,this._roomFromAnalytics=!0,this._navigate(`/room/${this._analyticsRoom}`))}_onAnalyticsRoomSelected(e){this._analyticsRoom=e.detail.areaId,this._navigate(`/analytics/${e.detail.areaId}`,{replace:!0})}_onActivityRoomSelected(e){this._activityRoom=e.detail.areaId;let t=e.detail.areaId?`/activity/${e.detail.areaId}`:`/activity`;this._navigate(t,{replace:!0})}_isEditing(){return this._editing&&this._activeTab===`areas`&&!this._selectedAreaId}_onRoomOrderChanged(e){let t=this._roomOrder;this._roomOrder=e.detail.order,this._areaInfosCache=to(this.hass,this._rooms,this._roomOrder),this._saveLayout({room_order:e.detail.order},()=>{this._roomOrder=t})}_onRoomHiddenChanged(e){let t=this._hiddenRooms,{areaId:n,hidden:r}=e.detail;this._hiddenRooms=r?[...new Set([...this._hiddenRooms,n])]:this._hiddenRooms.filter(e=>e!==n),this._saveLayout({hidden_rooms:this._hiddenRooms},()=>{this._hiddenRooms=t})}_onGroupByFloorChanged(e){let t=this._groupByFloor;this._groupByFloor=e.detail.value,this._saveLayout({group_by_floor:e.detail.value},()=>{this._groupByFloor=t})}async _saveLayout(e,t){this._layoutEpoch++,this._layoutSaves++,z(this,`saving`);try{await this.hass.callWS({type:`thermalaccountant/settings/save`,...e}),z(this,`saved`)}catch(e){console.debug(`[ThermalAccountant] save dashboard layout:`,e),t(),this._areaInfosCache=to(this.hass,this._rooms,this._roomOrder),z(this,`error`)}finally{this._layoutSaves--,this._layoutEpoch++,this._loadRooms()}}_onRoomUpdated(){this._loadRooms()}_renderSaveIndicator(){let e=this.hass.language,t=this._saveStatus,n=t===`saving`?`mdi:content-save-outline`:t===`saved`?`mdi:check`:`mdi:alert-circle-outline`,r=D(t===`saving`?`settings.saving`:t===`saved`?`settings.saved`:`settings.error`,e);return v`<span class="save-indicator ${t}" role="status" aria-live="polite">
      ${t===`idle`?b:v`<ha-icon .icon=${n} aria-hidden="true"></ha-icon>${r}`}
    </span>`}willUpdate(e){e.has(`route`)&&this._routeApplied&&this._applyRoute(),(e.has(`_rooms`)||e.has(`hass`)||e.has(`_roomOrder`))&&(this._areaInfosCache=to(this.hass,this._rooms,this._roomOrder))}updated(e){e.has(`hass`)&&this.hass&&!this._roomsLoaded&&!this._roomsError&&this._loadRooms(),e.has(`hass`)&&this.hass?.connection&&!this._boundConnectionReady&&(this._boundConnectionReady=()=>{this._loadRooms(),this.requestUpdate()},this.hass.connection.addEventListener(`ready`,this._boundConnectionReady))}_navigate(e,{replace:t=!1}={}){let n=`/thermalaccountant${e}`;t||n===location.pathname+location.search?history.replaceState(history.state,``,n):history.pushState({thermalaccountantFrom:location.pathname+location.search},``,n),window.dispatchEvent(new Event(`location-changed`))}_navigateBack(e){history.state?.thermalaccountantFrom===`/thermalaccountant${e}`?history.back():this._navigate(e,{replace:!0})}_applyRoute(){this._stopEditing();let e=this.route?.path??``;if(this._scheduleEntity=null,e.startsWith(`/schedule/`)){this._selectedAreaId=null,this._scheduleEntity=decodeURIComponent(e.slice(10));let t=new URLSearchParams(window.location.search);this._scheduleRoom=t.get(`room`)??``;let n=t.get(`kind`);this._scheduleKind=n===`cover`||n===`climate`?n:``,this._activeTab=this._scheduleRoom?`areas`:`schedules`}else if(e===`/schedules`)this._activeTab=`schedules`,this._selectedAreaId=null;else if(e.startsWith(`/room/`))this._activeTab=`areas`,this._selectedAreaId=decodeURIComponent(e.slice(6));else if(e.startsWith(`/analytics/`))this._activeTab=`analytics`,this._selectedAreaId=null,this._analyticsRoom=decodeURIComponent(e.slice(11));else if(e===`/analytics`)this._activeTab=`analytics`,this._selectedAreaId=null,this._analyticsRoom=``;else if(e.startsWith(`/activity/`))this._activeTab=`activity`,this._selectedAreaId=null,this._activityRoom=decodeURIComponent(e.slice(10));else if(e===`/activity`)this._activeTab=`activity`,this._selectedAreaId=null,this._activityRoom=``;else if(e===`/map`)this._activeTab=`map`,this._selectedAreaId=null;else if(e===`/settings`||e.startsWith(`/settings/`)){this._activeTab=`settings`,this._selectedAreaId=null;let t=decodeURIComponent(e.slice(10));this._settingsCategory=co(t)?t:``}else this._activeTab=`areas`,this._selectedAreaId=null}};I([w({attribute:!1})],$.prototype,`hass`,void 0),I([w({type:Boolean,reflect:!0})],$.prototype,`narrow`,void 0),I([w({type:Object})],$.prototype,`route`,void 0),I([w({type:Object})],$.prototype,`panel`,void 0),I([T()],$.prototype,`_activeTab`,void 0),I([T()],$.prototype,`_rooms`,void 0),I([T()],$.prototype,`_roomsWithoutArea`,void 0),I([T()],$.prototype,`_zoneGraph`,void 0),I([T()],$.prototype,`_boundaryFlow`,void 0),I([T()],$.prototype,`_roomsLoaded`,void 0),I([T()],$.prototype,`_roomsError`,void 0),I([T()],$.prototype,`_selectedAreaId`,void 0),I([T()],$.prototype,`_scheduleEntity`,void 0),I([T()],$.prototype,`_scheduleRoom`,void 0),I([T()],$.prototype,`_scheduleKind`,void 0),I([T()],$.prototype,`_scheduleOffAction`,void 0),I([T()],$.prototype,`_roomFromAnalytics`,void 0),I([T()],$.prototype,`_analyticsRoom`,void 0),I([T()],$.prototype,`_activityRoom`,void 0),I([T()],$.prototype,`_vacationActive`,void 0),I([T()],$.prototype,`_vacationTemp`,void 0),I([T()],$.prototype,`_vacationUntil`,void 0),I([T()],$.prototype,`_hiddenRooms`,void 0),I([T()],$.prototype,`_outdoorTemp`,void 0),I([T()],$.prototype,`_controlMode`,void 0),I([T()],$.prototype,`_climateControlActive`,void 0),I([T()],$.prototype,`_presenceEnabled`,void 0),I([T()],$.prototype,`_touEnabled`,void 0),I([T()],$.prototype,`_activityEnabled`,void 0),I([T()],$.prototype,`_touRules`,void 0),I([T()],$.prototype,`_compressorGroups`,void 0),I([T()],$.prototype,`_touLimits`,void 0),I([T()],$.prototype,`_touExtraTiers`,void 0),I([T()],$.prototype,`_touTierInfo`,void 0),I([T()],$.prototype,`_valveProtectionEnabled`,void 0),I([T()],$.prototype,`_sensorFrozenCheckEnabled`,void 0),I([T()],$.prototype,`_sensorAutoCalibrateEnabled`,void 0),I([T()],$.prototype,`_coilDryEnabled`,void 0),I([T()],$.prototype,`_coilDryMinutes`,void 0),I([T()],$.prototype,`_coilDryMode`,void 0),I([T()],$.prototype,`_coilDryFanMode`,void 0),I([T()],$.prototype,`_savings`,void 0),I([T()],$.prototype,`_anyoneHome`,void 0),I([T()],$.prototype,`_presencePersons`,void 0),I([T()],$.prototype,`_presenceAwayAction`,void 0),I([T()],$.prototype,`_saveStatus`,void 0),I([T()],$.prototype,`_roomOrder`,void 0),I([T()],$.prototype,`_groupByFloor`,void 0),I([T()],$.prototype,`_editing`,void 0),I([T()],$.prototype,`_elementsLoaded`,void 0),I([T()],$.prototype,`_settingsCategory`,void 0),I([T()],$.prototype,`_wide`,void 0),$=I([C(`thermalaccountant-panel`)],$)})();