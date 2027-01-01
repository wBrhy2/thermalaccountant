(function(){var e=Object.defineProperty,t=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(e){throw n=[e],e}},n=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r},r,i,a,o,s,c,l,u,d,f=t((()=>{r=globalThis,i=r.ShadowRoot&&(r.ShadyCSS===void 0||r.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,a=Symbol(),o=new WeakMap,s=class{constructor(e,t,n){if(this._$cssResult$=!0,n!==a)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(i&&e===void 0){let n=t!==void 0&&t.length===1;n&&(e=o.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),n&&o.set(t,e))}return e}toString(){return this.cssText}},c=e=>new s(typeof e==`string`?e:e+``,void 0,a),l=(e,...t)=>{let n=e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]);return new s(n,e,a)},u=(e,t)=>{if(i)e.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let n of t){let t=document.createElement(`style`),i=r.litNonce;i!==void 0&&t.setAttribute(`nonce`,i),t.textContent=n.cssText,e.appendChild(t)}},d=i?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return c(t)})(e):e})),p,m,h,g,_,ee,v,te,y,ne,re,ie,ae,oe,b,se=t((()=>{f(),{is:p,defineProperty:m,getOwnPropertyDescriptor:h,getOwnPropertyNames:g,getOwnPropertySymbols:_,getPrototypeOf:ee}=Object,v=globalThis,te=v.trustedTypes,y=te?te.emptyScript:``,ne=v.reactiveElementPolyfillSupport,re=(e,t)=>e,ie={toAttribute(e,t){switch(t){case Boolean:e=e?y:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},ae=(e,t)=>!p(e,t),oe={attribute:!0,type:String,converter:ie,reflect:!1,useDefault:!1,hasChanged:ae},Symbol.metadata??=Symbol(`metadata`),v.litPropertyMetadata??=new WeakMap,b=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=oe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&m(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=h(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??oe}static _$Ei(){if(this.hasOwnProperty(re(`elementProperties`)))return;let e=ee(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(re(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(re(`properties`))){let e=this.properties,t=[...g(e),..._(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(d(e))}else e!==void 0&&t.push(d(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return u(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?ie:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?ie:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??ae)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}},b.elementStyles=[],b.shadowRootOptions={mode:`open`},b[re(`elementProperties`)]=new Map,b[re(`finalized`)]=new Map,ne?.({ReactiveElement:b}),(v.reactiveElementVersions??=[]).push(`2.1.2`)}));function ce(e,t){if(!xe(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return pe===void 0?t:pe.createHTML(t)}function le(e,t,n=e,r){if(t===Me)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=be(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=le(e,i._$AS(e,t.values),i,r)),t}var ue,de,fe,pe,me,he,ge,_e,ve,ye,be,xe,Se,Ce,we,Te,Ee,De,Oe,ke,Ae,je,x,S,Me,C,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve,He,Ue,We,Ge,Ke,qe=t((()=>{ue=globalThis,de=e=>e,fe=ue.trustedTypes,pe=fe?fe.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,me=`$lit$`,he=`lit$${Math.random().toFixed(9).slice(2)}$`,ge=`?`+he,_e=`<${ge}>`,ve=document,ye=()=>ve.createComment(``),be=e=>e===null||typeof e!=`object`&&typeof e!=`function`,xe=Array.isArray,Se=e=>xe(e)||typeof e?.[Symbol.iterator]==`function`,Ce=`[ 	
\f\r]`,we=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Te=/-->/g,Ee=/>/g,De=RegExp(`>|${Ce}(?:([^\\s"'>=/]+)(${Ce}*=${Ce}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),Oe=/'/g,ke=/"/g,Ae=/^(?:script|style|textarea|title)$/i,je=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),x=je(1),S=je(2),je(3),Me=Symbol.for(`lit-noChange`),C=Symbol.for(`lit-nothing`),Ne=new WeakMap,Pe=ve.createTreeWalker(ve,129),Fe=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=we;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===we?c[1]===`!--`?o=Te:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=De):(Ae.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=De):o=Ee:o===De?c[0]===`>`?(o=i??we,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?De:c[3]===`"`?ke:Oe):o===ke||o===Oe?o=De:o===Te||o===Ee?o=we:(o=De,i=void 0);let d=o===De&&e[t+1].startsWith(`/>`)?` `:``;a+=o===we?n+_e:l>=0?(r.push(s),n.slice(0,l)+me+n.slice(l)+he+d):n+he+(l===-2?t:d)}return[ce(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Ie=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Fe(t,n);if(this.el=e.createElement(l,r),Pe.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=Pe.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(me)){let t=u[o++],n=i.getAttribute(e).split(he),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Be:r[1]===`?`?Ve:r[1]===`@`?He:ze}),i.removeAttribute(e)}else e.startsWith(he)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(Ae.test(i.tagName)){let e=i.textContent.split(he),t=e.length-1;if(t>0){i.textContent=fe?fe.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],ye()),Pe.nextNode(),c.push({type:2,index:++a});i.append(e[t],ye())}}}else if(i.nodeType===8){if(i.data===ge)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(he,e+1))!==-1;)c.push({type:7,index:a}),e+=he.length-1}}a++}}static createElement(e,t){let n=ve.createElement(`template`);return n.innerHTML=e,n}},Le=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??ve).importNode(t,!0);Pe.currentNode=r;let i=Pe.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Re(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new Ue(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=Pe.nextNode(),a++)}return Pe.currentNode=ve,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Re=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=C,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=le(this,e,t),be(e)?e===C||e==null||e===``?(this._$AH!==C&&this._$AR(),this._$AH=C):e!==this._$AH&&e!==Me&&this._(e):e._$litType$===void 0?e.nodeType===void 0?Se(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==C&&be(this._$AH)?this._$AA.nextSibling.data=e:this.T(ve.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Ie.createElement(ce(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new Le(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=Ne.get(e.strings);return t===void 0&&Ne.set(e.strings,t=new Ie(e)),t}k(t){xe(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(ye()),this.O(ye()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=de(e).nextSibling;de(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},ze=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=C,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=C}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=le(this,e,t,0),a=!be(e)||e!==this._$AH&&e!==Me,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=le(this,r[n+o],t,o),s===Me&&(s=this._$AH[o]),a||=!be(s)||s!==this._$AH[o],s===C?e=C:e!==C&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===C?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Be=class extends ze{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===C?void 0:e}},Ve=class extends ze{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==C)}},He=class extends ze{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=le(this,e,t,0)??C)===Me)return;let n=this._$AH,r=e===C&&n!==C||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==C&&(n===C||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Ue=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){le(this,e)}},We={M:me,P:he,A:ge,C:1,L:Fe,R:Le,D:Se,V:le,I:Re,H:ze,N:Ve,U:He,B:Be,F:Ue},Ge=ue.litHtmlPolyfillSupport,Ge?.(Ie,Re),(ue.litHtmlVersions??=[]).push(`3.3.2`),Ke=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Re(t.insertBefore(ye(),e),e,void 0,n??{})}return i._$AI(e),i}})),Je,w,Ye,Xe=t((()=>{se(),se(),qe(),qe(),Je=globalThis,w=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Ke(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Me}},w._$litElement$=!0,w.finalized=!0,Je.litElementHydrateSupport?.({LitElement:w}),Ye=Je.litElementPolyfillSupport,Ye?.({LitElement:w}),(Je.litElementVersions??=[]).push(`4.2.2`)})),Ze=t((()=>{})),T=t((()=>{se(),qe(),Xe(),Ze()})),E,Qe=t((()=>{E=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})}}));function D(e){return(t,n)=>typeof n==`object`?et(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}var $e,et,tt=t((()=>{se(),$e={attribute:!0,type:String,converter:ie,reflect:!1,hasChanged:ae},et=(e=$e,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)}}));function O(e){return D({...e,state:!0,attribute:!1})}var nt=t((()=>{tt()})),rt=t((()=>{})),it,at=t((()=>{it=(e,t,n)=>(n.configurable=!0,n.enumerable=!0,Reflect.decorate&&typeof t!=`object`&&Object.defineProperty(e,t,n),n)}));function ot(e,t){return(n,r,i)=>{let a=t=>t.renderRoot?.querySelector(e)??null;if(t){let{get:e,set:t}=typeof r==`object`?n:i??(()=>{let e=Symbol();return{get(){return this[e]},set(t){this[e]=t}}})();return it(n,r,{get(){let n=e.call(this);return n===void 0&&(n=a(this),(n!==null||this.hasUpdated)&&t.call(this,n)),n}})}return it(n,r,{get(){return a(this)}})}}var st=t((()=>{at()})),ct=t((()=>{})),lt=t((()=>{})),ut=t((()=>{})),dt=t((()=>{})),k=t((()=>{Qe(),tt(),nt(),rt(),st(),ct(),lt(),ut(),dt()}));T(),k();var ft=[`heat_min`,`heat_max`,`cool_min`,`cool_max`,`swing`],pt={heat_min:17,heat_max:28,cool_min:18,cool_max:30,swing:3};function mt(e,t){let n={...e};for(let e of ft){let r=t[e];typeof r==`number`&&!Number.isNaN(r)&&(n[e]=r)}return n}var ht=[`fan_only`,`dry`,`device_auto`,`off`],gt={en:{"panel.title":`ThermalAccountant`,"panel.tab.rooms":`Rooms`,"panel.tab.settings":`Settings`,"panel.tab.activity":`Activity`,"panel.loading":`Loading…`,"panel.load_error":`Rooms could not be loaded: {error}`,"panel.no_areas":`No areas configured in Home Assistant.`,"panel.no_areas_hint":`Add areas under Settings › Areas in Home Assistant.`,"badge.beta":`Beta`,"badge.beta_hint":`New and still being worked on, may change in the next updates.`,"common.learn_more":`Learn more`,"panel.stat.vacation":`Vacation`,"panel.floor_other":`Other`,"savings.label":`Savings`,"savings.saved_before":`ThermalAccountant has helped you save`,"savings.saved_after":`so far`,"savings.cost_more_before":`ThermalAccountant has cost you`,"savings.cost_more_after":`more so far`,"savings.next_year_before":`ThermalAccountant will help you save`,"savings.next_year_after":`over the next year`,"savings.next_year_cost_more_before":`Estimated extra cost of`,"savings.next_year_cost_more_after":`over the next year`,"savings.starting":`Savings tracking starts with your first priced control cycle.`,"savings.projection_pending":`Your next-year estimate appears after 7 days of tracking.`,"savings.compare":`Calculated cost {actual} vs {baseline} for a standard day/night thermostat`,"savings.info":`Estimated from ThermalAccountant's heating and cooling energy at your configured energy prices. The comparison is a plain set-temperature thermostat holding your comfort target by day and eco target at night, with no price-aware timing or planning. The next-year figure averages your trailing 365 days.`,"room.back":`Back to rooms`,"room.back_to_room":`Back to the room`,"room.back_to_analytics":`Back to analytics`,"room.section.climate_mode":`Climate Mode`,"room.section.schedule":`Schedule & temperatures`,"room.section.devices":`Devices`,"room.section.sensors":`Sensors`,"room.control_mode.full_control":`Full Control`,"room.control_mode.managed":`Managed`,"room.control_mode.full_control_info":`A room sensor measures the temperature. ThermalAccountant decides from it when to heat or cool and sets the devices accordingly. Along the way it learns how fast the room warms up and cools down again, and plans ahead with that.`,"room.control_mode.managed_info":`ThermalAccountant gives the devices the target temperature (from schedule, temporary temperature or vacation), they regulate with their own sensor. The model learns along, but nothing is controlled by it. With a temperature sensor under Sensors, ThermalAccountant controls the room itself.`,"room.error_save_fallback":`Not saved`,"room.climate_control_toggle":`Climate control`,"room.outdoor_toggle":`Outdoor area`,"room.outdoor_hint":`Measure only: no control, no mold protection, no learning.`,"room.alias.placeholder":`Custom display name`,"room.alias.clear":`Reset to area name`,"override.comfort":`Comfort`,"override.eco":`Eco`,"override.custom":`Custom`,"override.target":`Target`,"override.heat_to":`Heat to`,"override.cool_above":`Cool above`,"override.invalid_band":`Cooling target must be at or above the heating target`,"override.error_set":`Failed to change the temperature`,"override.error_clear":`Failed to end the temporary temperature`,"hero.target":`Target`,"hero.remaining":`{time} remaining`,"hero.heat_source_primary":`Heating with: radiators`,"hero.heat_source_secondary":`Heating with: AC`,"hero.heat_source_both":`Heating with: radiators and AC`,"hero.permanent":`Permanent`,"hero.waiting":`Waiting for readings…`,"hero.not_configured":`Not configured yet`,"hero.rhc_learning_paused":`Learning paused`,"hero.rhc_learning_paused.outdoor_unavailable":`To learn, ThermalAccountant needs an outdoor temperature. The outdoor sensor reports nothing right now and no weather forecast is set. Set up one of them under Settings › Sensors & data sources.`,"hero.compressor_protection_min_off":`Compressor protection: minimum off time`,"hero.compressor_protection_min_run":`Compressor protection: minimum run time`,"hero.compressor_protection_info":`This room shares an outdoor unit with other rooms. So the compressor does not keep switching on and off, it has to run for a minimum time and then stay off for a minimum time. Until then this device does not switch.`,"hero.coil_dry":`Drying ({time})`,"hero.coil_dry_drain":`Draining ({time})`,"hero.coil_dry_info":`The AC is drying its evaporator and switches off afterwards. If the room needs cooling, it stops at once.`,"card.target":`Target`,"card.waiting":`Waiting for readings…`,"card.humidity":`{value} humidity`,"card.thermostat":`Thermostat`,"card.ac":`AC`,"card.climate_device":`device`,"card.climate_devices":`devices`,"card.temp_sensor":`temperature sensor`,"card.temp_sensors":`temperature sensors`,"card.no_climate":`No device to heat or cool`,"card.outdoor":`Outdoor`,"card.rhc_active":`RHC active`,"card.rhc_learning":`RHC learning`,"card.compressor_min_run":`Min run {time}`,"card.compressor_min_off":`Min off {time}`,"card.not_controlled":`Not controlled by ThermalAccountant`,"mode.auto":`Auto`,"mode.auto_desc":`Heats or cools, depending on where the room is against its target`,"mode.auto_desc_heat":`Heats when the room is too cold. Cooling needs an AC`,"mode.auto_desc_cool":`Cools when the room is too warm. No device here can heat`,"mode.heat_only":`Heat Only`,"mode.heat_only_desc":`Heats only. Next to thermostats the AC heats only with "Choose heat source" on`,"mode.heat_only_desc_plain":`Heats only, never cools`,"mode.cool_only":`Cool Only`,"mode.cool_only_desc":`Cools with the AC only, thermostats stay off`,"mode.cool_only_desc_plain":`Cools only, never heats`,"mode.fan_only":`Fan Only`,"mode.fan_only_desc":`No heating or cooling; the ACs just circulate air`,"mode.dry":`Dry`,"mode.dry_desc":`No ThermalAccountant heating or cooling; the ACs run their dry mode`,"mode.device_auto":`Device Auto`,"mode.device_auto_desc":`No ThermalAccountant control; the ACs run their own automatic mode`,"mode.off":`Off`,"mode.off_desc":`Devices switched off; picking another mode turns control back on`,"mode.unsupported":`No device in this room can do this. Pick another mode.`,"mode.heating":`Heating`,"mode.cooling":`Cooling`,"mode.idle":`Standby`,"schedule.selector_label":`Switch schedules with`,"schedule.selector_value_boolean":`Current: {value}`,"schedule.selector_value_number":`Current value: {value}`,"schedule.selector_warning":`Several schedules but nothing to switch them: only the first one applies.`,"schedule.off_action_label":`When the schedule is off`,"schedule.off_action_eco":`Use eco temperature`,"schedule.off_action_off":`Turn off devices`,"schedule.state_active":`Active`,"schedule.today_blocks":`Today: {times}`,"schedule.today_none":`No schedule blocks today`,"schedule.state_inactive":`Inactive`,"schedule.state_unreachable":`Unreachable`,"schedule.no_schedules":`No schedule yet`,"schedule.removed":`Schedule “{name}” removed from this room`,"schedule.done":`Done`,"schedule.preheat_label":`Pre-heat before schedule blocks`,"schedule.preheat_hint":`Turn off for rooms that should not warm up beforehand, e.g. a bedroom at night. Heating then starts only shortly before the block.`,"schedule.preheat_precool_hint":`Turn off for rooms that should not warm up or cool down beforehand, e.g. a bedroom at night. Heating and cooling then start only shortly before the block.`,"schedule.preheat_precool_label":`Pre-heat and pre-cool before schedule blocks`,"schedule.precool_hint":`Turn off for rooms that should not cool down beforehand. Cooling then starts only shortly before the block.`,"schedule.precool_label":`Pre-cool before schedule blocks`,"schedule.follow_device_setpoint_label":`Take over changes made on the device`,"schedule.follow_device_setpoint_hint":`Only for devices that report their setpoint to Home Assistant. Leave it off if a device or an automation changes the setpoint by itself (own schedule, frost or window protection).`,"schedule.view_selector_prefix":`Active schedule selected by:`,"schedule.help_temps_title":`Where does the target come from?`,"schedule.help_temps":`The first rule that applies wins:`,"schedule.help_temps_1":`<strong>Temporary temperature</strong>: comfort, eco or custom, picked on the room or the dashboard card.`,"schedule.help_temps_2":`<strong>Vacation</strong>: the vacation temperature from the settings.`,"schedule.help_temps_3":`<strong>Nobody home</strong>: eco, or devices off, as set under presence.`,"schedule.help_temps_4":`<strong>Schedule</strong>: inside a block its own temperature, else comfort. Outside all blocks eco, or devices off. Without a schedule comfort.`,"schedule.help_temps_adjust":`On top of that: an empty room (occupancy sensors) keeps the schedule at eco at most, the electricity price can shift the schedule target, and mold protection raises the heat target.`,"schedule.help_block_title":`Temperature per block`,"schedule.help_block":`In the schedule editor every block can get its own temperature. Schedules from YAML take a <code>temperature</code> in the block's data:`,"schedule.help_block_note":`A block without its own temperature uses comfort.`,"schedule.help_split_title":`Separate heating/cooling targets per block`,"schedule.help_split":`In rooms set to Auto, a block gets separate heating and cooling targets with <code>heat_temperature</code> and <code>cool_temperature</code>:`,"schedule.help_split_note":`If one of them is missing, comfort applies for that side. Both take priority over <code>temperature</code>.`,"schedule.help_multi_title":`Multiple schedules`,"schedule.help_multi":`A room can have several schedules. A <strong>switch entity</strong> picks the one that applies: an <code>input_boolean</code> (off = schedule 1, on = schedule 2) or an <code>input_number</code> (the value is the number). Without one only the first applies.`,"schedule.column_comfort":`Comfort`,"schedule.column_eco":`Eco`,"schedule.row_heat":`Heat`,"schedule.row_cool":`Cool`,"schedule.comfort_hint":`Applies while the schedule is on and its block has no temperature of its own. Without a schedule comfort always applies.`,"schedule.eco_hint":`Applies when the schedule is off, nobody is home or the room is empty, depending on your settings, and when you pick Eco.`,"schedule.from_schedule":`{temp} from the schedule`,"schedule.fallback":`Comfort · {temp}`,"schedule.block_temp_rejected":`Values outside the valid range {min}–{max}\xA0{unit}: {values}. The comfort target applies instead. Typo in the schedule?`,"schedule.eco_detail":`Eco · {temp}`,"schedule.off_detail":`Off · devices off`,"devices.no_climate":`There is no thermostat or AC in this area.`,"devices.occupancy_eco":`Eco when the room is empty`,"devices.occupancy_eco_delay":`Delay before eco`,"devices.occupancy_eco_view":`Eco after {time} without occupancy`,"devices.occupancy_manual":`Manual while occupied`,"devices.occupancy_manual_delay":`Delay before resuming`,"devices.occupancy_manual_view":`Left to the device while occupied · resumes {time} after empty`,"devices.window_open_delay":`Pause after`,"devices.window_close_delay":`Resume after`,"devices.other_area":`Other area`,"devices.type_thermostat":`Thermostat`,"devices.type_ac":`AC`,"devices.type_label":`Type`,"devices.heating_system_type":`Heating system`,"devices.heating_system_type_info":`Radiators and especially underfloor heating keep giving off heat after they stop. ThermalAccountant counts this afterglow and overshoots less. Underfloor heating also runs longer at a time.`,"devices.system_type_none":`Standard`,"devices.system_type_radiator":`Radiator`,"devices.system_type_underfloor":`Underfloor heating`,"devices.underfloor_delay_hint":`Underfloor heating reacts slowly. Pause only after the window has been open for at least 5 minutes.`,"devices.heating_system_type_boost_hint":`If the heating system has changed, pick "Re-learn faster" for the room under Settings › Model training.`,"devices.idle_action":`When idle`,"devices.idle_action_off":`Turn off`,"devices.idle_action_fan_only":`Fan only`,"devices.idle_action_setback":`Setback`,"devices.setback_auto_off":`Turn off after an hour without demand`,"devices.idle_action_low":`Low setpoint`,"devices.idle_fan_mode":`Fan speed`,"devices.idle_fan_mode_keep":`Keep current speed`,"devices.setpoint_mode":`Setpoint mode`,"devices.setpoint_mode_proportional":`Proportional`,"devices.setpoint_mode_direct":`Direct`,"devices.setpoint_offset":`Setpoint offset`,"devices.coil_dry_on":`Always on`,"devices.coil_dry_off":`Always off`,"devices.coil_dry_minutes":`Drying time`,"devices.coil_dry_mode":`Drying mode`,"devices.coil_dry_mode_fan_only":`Fan only`,"devices.coil_dry_mode_dry":`Dehumidify`,"devices.coil_dry_minutes_own":`Own duration`,"devices.coil_dry_mode_inherit":`As global ({value})`,"devices.coil_dry_fan_mode":`Fan speed while drying`,"devices.coil_dry_fan_mode_inherit":`As global ({value})`,"devices.coil_dry_fan_mode_keep":`Keep current speed`,"devices.coil_dry_global_off_hint":`Evaporator drying is off in the settings, so it does not run for this device. Turn it on there, or set this device to "Always on".`,"devices.valve_protection_excluded":`Excluded from valve protection`,"devices.valve_direct_control":`Direct valve control`,"devices.valve_opening_entity":`Valve opening degree`,"devices.valve_closing_entity":`Valve closing degree`,"devices.valve_idle_opening_entity":`Valve opening while idle`,"devices.valve_closing_mode":`Second value is`,"devices.valve_closing_mode_closing_degree":`Closing degree`,"devices.valve_closing_mode_idle_opening":`Idle opening`,"devices.valve_direct_badge":`Direct valve`,"devices.info.intro":`What each setting does is under the info icon next to it. How ThermalAccountant drives thermostats and ACs is in the documentation.`,"hero.window_open":`Window open, paused`,"card.window_open":`Window open`,"room.section.covers":`Covers & blinds`,"room.section.boundaries":`Interior boundaries`,"detail.boundaries.none":`No interior boundaries: this room only exchanges heat with the outdoors.`,"detail.boundaries.add":`Add a connection`,"detail.boundaries.add_hint":`An opening is a doorless connection (hallway, kitchen to dining). A door tracks its open/closed sensor. Heat that flows here is separate from the loss to outdoors.`,"detail.boundaries.neighbor":`Other side`,"detail.boundaries.kind":`Type`,"detail.boundaries.kind_opening":`Opening`,"detail.boundaries.kind_door":`Door`,"detail.boundaries.sensor":`Open/closed sensor`,"detail.boundaries.delete":`Remove this connection`,"detail.boundaries.save":`Add`,"detail.boundaries.cancel":`Cancel`,"detail.boundaries.new_section":`New section...`,"detail.boundaries.section_name":`Section name`,"detail.boundaries.create_section":`Create the section`,"detail.boundaries.err_no_neighbor":`Pick the section on the other side first.`,"detail.boundaries.state_open":`open`,"detail.boundaries.state_closed":`closed`,"detail.boundaries.state_unknown":`state unknown`,"detail.boundaries.state_default":`assumed {state}`,"detail.boundaries.to":`to`,"detail.boundaries.declared_in":`Declared in {name} - edit there`,"detail.boundaries.mirrored_hint":`These connections are declared from the other room. They count here too, but can only be edited there, so they are left out of the pickers.`,"detail.boundaries.new_connection":`New connection`,"detail.boundaries.default_state":`Assumed state without sensor`,"detail.boundaries.help_body":`Each connection is declared once, on one side, toward a section of the house from the Rooms tab. The other room sees it too and cannot declare it again - edit it on the side that declares it, which the row names. An opening is a doorless connection that always exchanges heat. A door follows its open/closed sensor; without a sensor the assumed state applies. How much heat crosses a connection, and by which law, is not set here: the backend assigns it and learns the effective values from the rooms' temperatures. A section that is not set up yet gets set up when picked, and a new section created here becomes a real room on the Rooms tab.`,"covers.auto_control":`Control covers automatically`,"covers.auto_control_hint":`Off: ThermalAccountant does not move the covers at all, not by schedule and not at night either.`,"covers.deploy_threshold":`Deploy threshold`,"covers.deploy_threshold_hint":`Covers go down when the sun is expected to heat the room this far past the target.`,"covers.min_position":`Lowest shading position`,"covers.min_position_hint":`Sun protection never closes the covers further. 0 = fully closed.`,"covers.override_minutes":`Pause after manual move`,"covers.override_minutes_hint":`How long the automation waits after you move a cover by hand. 0 = no pause.`,"covers.no_covers":`No covers yet.`,"covers.shading_active":`Shading active`,"covers.no_shading":`No shading right now`,"covers.auto_paused":`Automation paused, cover moved by hand`,"covers.auto_paused_until":`Automation paused until`,"covers.resume_auto":`Resume automation`,"covers.night_close":`Close at night`,"covers.night_close_hint":`Closes at sunset and opens at sunrise.`,"covers.night_close_active":`Night closing active`,"covers.window_hold":`Wait for closed windows`,"covers.window_hold_hint":`While a window or door sensor of this room reports open, ThermalAccountant does not lower the covers and catches up once it is closed. For covers that would hit an open window (inside covers, roof windows). A cover that is already moving is not stopped.`,"covers.window_hold_active":`Window open, covers wait`,"covers.schedule_group_title":`Schedule`,"covers.solar_group_title":`Sun protection`,"covers.schedule_section_hint":`Force position: the schedule sets the position. Allow solar protection: ThermalAccountant shades only while the schedule is on.`,"covers.add_schedule":`Add schedule`,"covers.schedule_mode_force":`Force position`,"covers.schedule_mode_gate":`Allow solar protection`,"covers.schedule_selector":`Switch schedules with`,"covers.schedule_selector_hint":`input_boolean: off = schedule 1, on = schedule 2. input_number: the value picks the schedule number.`,"covers.schedule_selector_warning":`Several schedules but nothing to switch them: only the first one applies.`,"covers.schedule_state_active":`Active`,"covers.schedule_state_inactive":`Inactive`,"covers.schedule_state_unreachable":`Unreachable`,"covers.schedule_active":`Schedule active`,"covers.schedule_removed":`Schedule “{name}” removed from the covers`,"covers.night_position":`Night position`,"covers.night_position_hint":`How far the covers close at night. 0 % = fully closed. A cover's "Fully closed at" applies here too.`,"covers.night_close_elevation":`Sun elevation`,"covers.night_close_elevation_hint":`Sun elevation at which the covers close and open again. 0° = sunset, -6° = dusk, 5° = still light.`,"covers.night_close_offset":`Time offset`,"covers.night_close_offset_hint":`Shifts the time on top of that. +20 = 20 minutes later, negative = earlier.`,"covers.outdoor_min_temp":`Shade only from outdoor`,"covers.outdoor_min_temp_hint":`Colder outside, the covers stay open for the sun: its warmth is welcome then.`,"covers.per_cover_min_short":`Fully closed at`,"covers.per_cover_min_position":`Fully closed at`,"covers.per_cover_min_position_hint":`ThermalAccountant never closes this cover further. For covers that are already fully closed above 0 %.`,"covers.snap_deploy":`Straight to the lowest position`,"covers.snap_deploy_hint":`Goes straight to the lowest position instead of in steps.`,"covers.info.selection_title":`Choosing covers`,"covers.info.selection_body":`Covers from this area or entities from other areas. ThermalAccountant tracks their position and can move them automatically.`,"covers.info.schedule_title":`Schedule`,"covers.info.schedule_body":`A Home Assistant schedule sets when the covers close, e.g. for privacy in the evening. The position attribute in the block says how far. With "Force position" the schedule comes before sun protection and night closing, with "Allow solar protection" ThermalAccountant shades only while the schedule is on.`,"covers.info.solar_title":`Sun protection`,"covers.info.solar_body":`If the sun would heat the room past the target, ThermalAccountant lowers the covers beforehand. The deploy threshold sets how far past. While the room model is still learning, ThermalAccountant uses a cautious default.`,"covers.info.night_title":`Night closing`,"covers.info.night_body":`Closes the covers at sunset and opens them at sunrise. The night position sets how far, e.g. 10 % = almost closed.`,"covers.info.override_title":`Moved by hand`,"covers.info.override_body":`If you move a cover by hand, the automation pauses for the set time.`,"covers.info.priority_title":`What comes first`,"covers.info.priority_body":`Moved by hand > schedule > night closing > sun protection. If none of them applies, the covers stay open.`,"covers.info.entities_title":`Entities in Home Assistant`,"covers.info.entities_body":`ThermalAccountant creates two entities per room: switch.thermalaccountant_{area}_cover_auto switches the cover automation, e.g. in automations, and binary_sensor.thermalaccountant_{area}_cover_paused is on while the automation is paused after a manual move.`,"covers.orientation_group_title":`Facing`,"covers.orientation_hint":`Set the compass direction each cover faces. ThermalAccountant then shades only while the sun is actually on that side of the building. Without a direction, covers react to sunshine in general and may close from sunrise, even on a north window.`,"covers.orientation_none":`Any direction`,"covers.orientation_N":`N`,"covers.orientation_NE":`NE`,"covers.orientation_E":`E`,"covers.orientation_SE":`SE`,"covers.orientation_S":`S`,"covers.orientation_SW":`SW`,"covers.orientation_W":`W`,"covers.orientation_NW":`NW`,"covers.orientation_N_full":`North`,"covers.orientation_NE_full":`Northeast`,"covers.orientation_E_full":`East`,"covers.orientation_SE_full":`Southeast`,"covers.orientation_S_full":`South`,"covers.orientation_SW_full":`Southwest`,"covers.orientation_W_full":`West`,"covers.orientation_NW_full":`Northwest`,"settings.general_title":`General`,"settings.group_by_floor":`Group rooms by floor`,"settings.climate_control_active":`Climate control active`,"settings.climate_control_hint":`Off: ThermalAccountant keeps measuring and learning but sends no commands. The devices stay as they are and keep regulating on their own.`,"settings.learning_title":`Model training`,"settings.learning_hint":`Paused: no new measurements, what was learned stays.`,"settings.learning_room_paused":`room paused`,"settings.learning_rooms_paused":`rooms paused`,"settings.learning_rooms":`Rooms`,"settings.learning_state.ready":`Controls predictively (RHC)`,"settings.learning_state.learning":`Still learning, confidence {confidence}`,"settings.learning_state.no_data":`No measurements yet`,"settings.learning_state.paused":`Learning paused`,"settings.learning_state.waiting":`Waiting for an outdoor temperature`,"settings.learning_state.outdoor":`Outdoor area, does not learn`,"settings.boost_room":`Re-learn {room} faster`,"settings.sensors_title":`Sensors & data sources`,"settings.control_title":`Control`,"settings.outdoor_sensor_label":`Outdoor temperature sensor`,"settings.outdoor_current":`Outside right now: {temp}`,"settings.outdoor_waiting":`Waiting for readings…`,"settings.outdoor_humidity_label":`Outdoor humidity sensor`,"settings.outdoor_humidity_current":`Outside right now: {value}`,"settings.outdoor_cooling_min":`No cooling below`,"settings.outdoor_cooling_min_hint":`If it is colder outside, ThermalAccountant does not cool. A temporary temperature set on the room lifts the limit.`,"settings.outdoor_heating_max":`No heating above`,"settings.outdoor_heating_max_hint":`If it is warmer outside, ThermalAccountant does not heat. A temporary temperature set on the room lifts the limit.`,"settings.saving":`Saving…`,"settings.saved":`Saved`,"settings.error":`Error saving`,"settings.control_mode":`Control mode`,"settings.control_mode_simple":`Simple (on/off)`,"settings.control_mode_rhc":`Predictive (RHC)`,"settings.control_mode_hint":`Predictive: ThermalAccountant plans with the learned room model. While it is still learning, it simply switches on and off. Simple: always just on and off. The model keeps learning anyway, and the covers then use a simpler sun estimate.`,"settings.weather_entity":`Weather forecast`,"settings.weather_entity_hint":`Optional. Gives the outdoor temperature for the next hours and steps in when the outdoor sensor fails.`,"settings.weather_split_toggle":`My weather forecast doesn't include everything`,"settings.weather_split_toggle_hint":`Some weather services leave out data ThermalAccountant needs. Turn this on to assign a separate sensor or weather entity for each value. What you set here overrides the weather forecast above; what you leave empty keeps coming from it.`,"settings.forecast_temp_label":`Temperature forecast`,"settings.current_cloud_label":`Cloud coverage now`,"settings.forecast_cloud_label":`Cloud coverage forecast`,"settings.current_wind_label":`Wind speed now`,"settings.forecast_wind_label":`Wind speed forecast`,"settings.forecast_humidity_label":`Humidity forecast`,"settings.forecast_precipitation_label":`Precipitation forecast`,"settings.weather_split_source_hint":`A weather entity contributes that field from its hourly forecast; a plain sensor holds its current value for the coming hours.`,"settings.weather_split_wind_note":`Wind, humidity and precipitation feed the Weather model level; select Weather as the model complexity to let the model learn their effect.`,"settings.outdoor_unavailable_notify":`Notify when outdoor temperature is unavailable`,"settings.sensor_stale_label":`Sensor staleness timeout`,"settings.sensor_stale_info":`Minutes without a report before a room sensor counts as stale. A stable room silences change-only sensors, so do not set this short; a sensor that agrees with a fresh source stays in charge however quiet it is.`,"settings.sensor_stale_hint":`While nothing reports fresh, comfort keeps running on the newest reading; the thermal model only pauses until it does.`,"settings.temp_readout_avg_label":`Readout smoothing window`,"settings.temp_readout_avg_info":`Minutes of rolling mean behind the temperature shown on cards, the room page and the climate entity. Control decisions and the thermal model keep using the live reading.`,"settings.temp_readout_avg_hint":`0 switches the smoothing off. During a sensor gap the window ages out and the readout falls back to the last raw value until a source reports fresh again.`,"settings.sensor_frozen":`Suspend stuck sensors`,"settings.sensor_frozen_hint":`Default for every room and every sensor group. A source that shows no change through a full window while others in its own group move is a replayed or dead reading - it gets suspended, the next ranked source in that group takes over, and a notification fires. It returns on its own when it moves again. Temperature also checks continuous heating or cooling away from target. Changing this switch sets all rooms and all groups to the new value.`,"settings.sensor_frozen_minutes":`Minutes without change before suspension`,"settings.sensor_frozen_minutes_info":`How long a source must hold its number while other sources in the same group move before it is suspended. Temperature also needs continuous heating or cooling away from target. Freezing exactly on target is equilibrium and never counts.`,"settings.sensor_auto_calibrate":`Automatic calibration`,"settings.sensor_auto_calibrate_hint":`Default for every room and every sensor group: quietly measure instruments against the group's truth and correct them automatically. Changing this switch sets all rooms and all groups to the new value.`,"settings.outdoor_unavailable_notify_hint":`A notification in Home Assistant when no outdoor temperature arrives for 30 minutes, neither from the sensor nor from the weather forecast. Learning already pauses as soon as it is missing.`,"settings.prediction_enabled":`Temperature prediction`,"settings.prediction_enabled_hint":`Shows in the analytics chart how the temperature is likely to go on. Turn it off if the page loads slowly.`,"settings.activity_log_enabled":`Activity log`,"settings.activity_log_enabled_hint":`Keeps the control decisions of the last 24 hours on the Activity tab: mode and target moves, window, presence and protection gates, price shifts. Nothing leaves Home Assistant; switching the log off clears it.`,"vacation.title":`Vacation mode`,"vacation.hint":`Ends by itself on the end date, without one only when you switch it off.`,"vacation.end_date":`End date & time`,"vacation.end_day":`End date`,"vacation.end_time":`Time`,"vacation.setback_temp":`Setback temperature`,"tabs.analytics":`Analytics`,"analytics.select_room":`Select room`,"analytics.temperature":`Temperature`,"analytics.target":`Target`,"analytics.prediction":`Prediction`,"analytics.backtest":`Prediction`,"analytics.backtest_delta":`Difference from the prediction`,"analytics.deviation_idle":`Off after 1 h (idle)`,"analytics.deviation_heat":`Off after 1 h (heating)`,"analytics.deviation_cool":`Off after 1 h (cooling)`,"analytics.deviation_active":`Off after 1 h (heating/cooling)`,"analytics.deviation_collecting":`Still collecting: needs a few hours of data recorded since the update`,"analytics.deviation_warmer":`Room mostly {delta} warmer than calculated`,"analytics.deviation_cooler":`Room mostly {delta} cooler than calculated`,"analytics.device_setpoint":`Device setpoint`,"analytics.outdoor":`Outdoor`,"analytics.model_status":`Model status`,"analytics.confidence":`Confidence`,"analytics.heating_rate":`Heating strength`,"analytics.cooling_rate":`Cooling strength`,"analytics.afterglow":`Afterglow`,"analytics.afterglow_sub":`In this room it fades in about {time}.`,"analytics.afterglow_unmeasured":`Not measured yet: ThermalAccountant measures it after the next heating runs.`,"analytics.solar_gain":`Solar gain (full sun)`,"analytics.solar_gain_sub":`Now {now}, today up to {today}.`,"analytics.aux_src_active":`Per-source model active`,"analytics.occupancy_gain":`Occupancy gain`,"analytics.time_constant":`Time constant`,"analytics.data_points":`Data points`,"analytics.last_learned":`Last learned {time}`,"analytics.control_mode_rhc":`RHC active`,"analytics.control_mode_bangbang":`RHC learning`,"analytics.info.now":`Computed from the learned model for the current room and outdoor temperature and sun, at full power. ThermalAccountant plans with exactly these figures: on a cold day heating takes longer and the room cools faster, so it starts earlier. The values change with the weather, the model keeps learning with every reading.`,"analytics.info.confidence":`How well the model knows the room: enough readings while idle and while heating or cooling, and how accurately it predicts. Around 50 % it usually still lacks heating or cooling runs. Predictive control starts once enough runs are measured and the prediction is within ±{threshold}, which can be below 80 %.`,"analytics.info.deviation":`How far off the model was after one hour in the selected range. For every reading ThermalAccountant runs the model one hour forward from the reading an hour before, with what really happened in between (heating or cooling, outdoor temperature, sun, open windows), and compares it with the reading. It uses today's model, so after a change to the room older days count against it. The smaller the value, the better ThermalAccountant can time pre-heating and switching off. The dashed grey line in the chart shows the same hour by hour.`,"analytics.summary":`This period`,"analytics.comfort_within":`on target`,"analytics.comfort_below":`Too cold`,"analytics.comfort_above":`Too warm`,"analytics.comfort_pending":`Time on target appears once ThermalAccountant has recorded targets for this room.`,"analytics.run":`{count} run`,"analytics.runs":`{count} runs`,"analytics.history_chart":`History`,"analytics.panel_outdoor":`Outdoor temperature`,"analytics.humidity":`Humidity`,"analytics.target_band":`Target range`,"analytics.humidity_very_dry":`very dry`,"analytics.humidity_dry":`dry`,"analytics.humidity_humid":`humid`,"analytics.humidity_very_humid":`very humid`,"analytics.rhythm":`Daily rhythm`,"analytics.rhythm_activity":`Running`,"analytics.rhythm_comfort":`On target`,"analytics.rhythm_hint":`Click a date or a cell to show that day above, point at a cell to see the hour.`,"analytics.rhythm_no_values":`No readings in this hour`,"analytics.rhythm_hint_touch":`Tap a date to show that day above, a cell to see the hour.`,"analytics.heat_loss":`Heat loss`,"analytics.heat_loss_sub":`At {delta} difference to outside.`,"analytics.info.summary":`On target means the room was at most {tolerance} below its heating target or above its cooling target. A room that only heats can only be too cold, one that only cools only too warm. Times with an open window do not count. Runs come from one reading every 3 to 5 minutes, so very short runs can be missing. After a heating run the room often keeps warming for a while: "then avg." is how far it went past the target the run heated for within the hour after it. A pre-heat run counts against the coming target (cooling likewise below the target).`,"analytics.info.heat_loss":`How fast the room cools down without heating at the difference to outside shown above (twice that difference means twice as fast). The lower, the better insulated. To judge a renovation, compare the value before and after. Learned from the room's own behavior; per hour rather than in watts because the model does not know the size of the room.`,"analytics.info.time_constant":`In this time the room, without heating, covers almost two thirds of the way to the outdoor temperature. Longer means better insulated.`,"analytics.info.heating_rate":`How fast the heating warms the room at full power, in degrees per hour. ThermalAccountant uses it to work out when to start heating.`,"analytics.info.cooling_rate":`How fast the AC cools the whole room, walls and furniture included, at full power. The model handles separately that the air at the sensor drops faster at first and springs back after the stop.`,"analytics.info.afterglow":`How much warmer a 10-minute heating run still makes the room after it stops, because the radiators have stored heat, and how long that takes to fade. ThermalAccountant measures this after every run and stops heating earlier to match. If it is large, the room heats in shorter steps so it does not overshoot.`,"analytics.info.solar_gain":`How fast the sun warms the room on a clear summer noon. What arrives right now and at most today is shown below; in winter it is often a quarter. ThermalAccountant heats less when sun is coming. The tile appears once the model has seen sun.`,"analytics.info.occupancy_gain":`How much warmer the room gets per hour while a sensor reports it occupied (people, devices). Learned from the occupied times; until then a dash shows here.`,"analytics.info.data_points":`Readings the model has learned from. About one is added every 3 minutes.`,"analytics.no_data":`No data yet`,"settings.reset_title":`Reset model`,"settings.orphans_title":`Rooms without area`,"settings.intro.orphans":`Rooms whose Home Assistant area was deleted. ThermalAccountant no longer controls them but keeps their settings and what they learned.`,"settings.orphans_delete":`Delete room`,"settings.orphans_deleting":`Deleting…`,"settings.orphans_delete_confirm":`Delete "{name}" with its settings and learned data?`,"settings.reset_all_label":`All rooms`,"settings.reset_all_hint":`Deletes the model and history of every room.`,"settings.reset_all_btn":`Reset all`,"settings.reset_all_confirm":`Delete the model and history of every room? All rooms then learn from scratch.`,"settings.reset_room_label":`One room`,"settings.reset_room_hint":`Deletes the model and history of one room.`,"settings.reset_room_confirm":`Delete this room's model and history? It then learns from scratch.`,"settings.reset_room_confirm_history":`Delete the history of this outdoor area?`,"settings.reset_room_confirm_no_model":`Delete this room's history? Without a temperature sensor or device it learns no model.`,"settings.reset_room_select":`Select room`,"settings.reset_btn":`Reset`,"settings.reset_no_rooms":`No rooms yet.`,"settings.boost_title":`Re-learn faster`,"settings.boost_hint":`After a change to the room (new radiator, AC, insulation), pick the graduation cap icon next to the room. New measurements then count more, and the model usually takes on the change with the next heating or cooling runs instead of after about a day. Start from scratch:`,"settings.boost_confirm":`New measurements count more until the next heating or cooling runs are measured. This cannot be undone.`,"learning.boost_active":`Re-learning faster, about {time} left`,"learning.boost_info":`After "Re-learn faster" new measurements count more for a while, so the model picks up a change in the room sooner. It fades by itself. The time left is an estimate, it only runs while the room learns (window closed, outdoor temperature known).`,"analytics.range_1d":`Today`,"analytics.range_2d":`2 days`,"analytics.range_7d":`Week`,"analytics.range_30d":`Month`,"analytics.export":`Measurements`,"analytics.heating_period":`Heating`,"analytics.cooling_period":`Cooling`,"analytics.blind_position":`Cover position`,"analytics.window_open_period":`Window open`,"analytics.chart_info_title":`How to read this chart`,"analytics.copy_diagnostics":`Diagnostics`,"analytics.export_download":`Download file`,"analytics.export_clipboard":`Copy to clipboard`,"analytics.chart_info_body":`**Lines:** The solid line is the measured room temperature, the green dashed line the target in force. Where something other than the schedule set it, it changes color: pink for a temporary temperature, gray-blue when nobody was home, on vacation or the room was empty, brown for mold protection; the tooltip names the reason. Right of the now line: target and prediction (dotted) for the next 3 hours, using the weather forecast if one is set up. The dashed grey line shows what the model calculates for each moment from the reading one hour before and what really happened since: where it runs far from the measured line, the model does not know the room well yet.

**Target range:** The figures above count the pale green band as on target: from {tolerance} below the heating target up to {tolerance} above the cooling target (heat only: everything from the heating side up, cool only: everything from the cooling side down). Below it is tinted pale blue (too cold), above it pale red (too warm).

**Strip and areas:** The strip along the bottom shows when the room heated (orange) or cooled (blue), a gray area an open window.

**Below:** Outdoor temperature; humidity with a green band for 40–60 % (line yellow at 30–40 and 60–70 %, red beyond; too dry irritates the airways, too humid favors mold on cold walls); electricity price in the source's unit when the room follows the price: green cheap, gray normal, red expensive.`,"presence.title":`Presence`,"presence.hint_detail":`In each room you can pick which persons count there.`,"presence.add_entity":`Add person`,"room.section.presence":`Presence`,"presence.room_help_header":`How does per-room presence work?`,"presence.room_help_body":`The room goes to eco or switches its devices off, depending on the setting, when none of the chosen people is home. Without a choice everyone counts.`,"presence.state_home":`Home`,"presence.state_away":`Away`,"presence.room_none_assigned":`Everyone counts: eco when nobody is home`,"presence.room_none_assigned_off":`Everyone counts: devices off when nobody is home`,"presence.missing_entity_hint":`This entity no longer exists in Home Assistant. Remove it to clear it from this room.`,"presence.ignore_toggle":`Ignore presence`,"presence.help_ignore_title":`What does "Ignore presence" do?`,"presence.help_ignore_body":`The room always follows its schedule, even when nobody is home. For example a guest room or a room with pets.`,"presence.tile_ignored":`Never switches to eco because nobody is home`,"presence.away_action_label":`When nobody is home`,"presence.away_action_eco":`Use eco temperature`,"presence.away_action_off":`Turn off devices`,"presence.clears_override_label":`Absence pauses a temporary temperature`,"presence.clears_override_hint":`When nobody is home, a temporary temperature pauses and the room follows the away rule. When someone comes back, it applies again until it runs out.`,"presence.room_disabled":`Presence is off in the settings. What you set here only takes effect once it is on there.`,"presence.room_no_persons":`No person is set up in the settings yet. Until then no room goes to eco or off because nobody is home.`,"presence.room_inactive":`Presence has no effect`,"presence.open_settings":`Presence in the settings`,"presence.ignore_sub":`Room always follows its schedule`,"presence.ignore_info":`The room never goes to eco or off because nobody is home. For example a guest room or a room that should always stay warm.`,"presence.room_persons":`People for this room`,"presence.persons_info":`When none of these people is home, the away rule applies to the room (eco or off). Without a choice everyone from the settings counts.`,"presence.others":`More people from the settings`,"presence.only_some":`Only let certain people count`,"presence.only_this":`Count only this person`,"card.presence_away":`Away`,"valve_protection.title":`Valve protection`,"valve_protection.hint":`Applies to every thermostat unless a device is excluded.`,"valve_protection.interval_label":`Move after`,"valve_protection.interval_suffix":`days`,"valve_protection.interval_hint":`How many days a valve may stand still before ThermalAccountant moves it briefly (1–90).`,"compressor.title":`Compressor protection`,"compressor.no_groups":`No group yet.`,"compressor.add_group":`Add compressor group`,"compressor.group_name":`Group name`,"compressor.members":`Indoor units`,"compressor.members_hint":`All devices on this outdoor unit or boiler: indoor units, thermostats, fan coils.`,"compressor.draft_no_members":`Saved once it has an indoor unit.`,"compressor.min_run":`Minimum run time`,"compressor.min_run_hint":`The compressor runs at least this long after it starts.`,"compressor.min_run_suffix":`min`,"compressor.min_off":`Minimum off time`,"compressor.min_off_hint":`The compressor stays off at least this long after it stops.`,"compressor.min_off_suffix":`min`,"compressor.delete":`Delete group`,"compressor.delete_confirm":`Delete compressor group "{name}"?`,"compressor.master_entity":`Main device`,"compressor.master_entity_hint":`The device that supplies the group, e.g. a gas boiler, the outdoor unit of a heat pump or the main switch of a ducted system. ThermalAccountant switches it on as soon as a room wants to heat or cool, and off when all rooms are idle. Leave empty if you only need the script or the short-cycle protection.`,"compressor.conflict_resolution":`When rooms want opposite things`,"compressor.conflict_resolution_hint":`What applies when one room wants to heat and another wants to cool at the same time. Heating first is the safe choice against frost. Majority: a tie heats. By outdoor temperature: above "No heating above" from the settings it cools, below it heats.`,"compressor.conflict_heating_priority":`Heating first`,"compressor.conflict_cooling_priority":`Cooling first`,"compressor.conflict_majority":`Majority`,"compressor.conflict_outdoor_temp":`Based on outdoor temperature`,"compressor.action_script":`Script`,"compressor.action_script_hint":`A script that runs on every change between heating, cooling and idle, with or without a main device. For example to cancel a Vaillant Quick Veto or switch a relay. It gets the variables action (heat/cool/idle), master_entity, members and active_members.`,"compressor.enforce_uniform_mode":`All in the same mode`,"compressor.enforce_uniform_mode_hint":`All devices in the group heat, or all cool. A room that wants the opposite waits meanwhile. For heat pumps that start by themselves but need all indoor units in the same mode.`,"coil_dry.title":`Evaporator drying`,"coil_dry.hint":`Applies to every AC unless set otherwise on the device.`,"coil_dry.duration_label":`Drying time`,"coil_dry.duration_suffix":`min`,"coil_dry.duration_hint":`How long the fan keeps running (1–60 min). At a low fan speed about twice as long as at a high one.`,"coil_dry.min_cooling_label":`Minimum cooling time`,"coil_dry.min_cooling_suffix":`min`,"coil_dry.min_cooling_hint":`Only dry once the AC has cooled this long. Short cooling runs are added up (1–240 min).`,"coil_dry.mode_label":`Drying mode`,"coil_dry.mode_fan_only":`Fan only`,"coil_dry.mode_dry":`Dehumidify`,"coil_dry.mode_dry_warning":`When dehumidifying the compressor keeps running and cools the fins down again, which works against drying. Only pick this if your device's dry mode mainly runs the fan.`,"coil_dry.fan_mode_label":`Fan speed while drying`,"coil_dry.fan_mode_keep":`Keep current speed`,"coil_dry.fan_mode_hint":`Higher dries faster but is louder. If the device does not know the speed, it keeps its current one.`,"coil_dry.drain_label":`Drain time`,"coil_dry.drain_suffix":`min`,"coil_dry.drain_hint":`The AC stays off first so the condensate can drain, then the fan starts (0–15 min). Less moisture is blown back into the room.`,"mold.title":`Mold protection`,"mold.detection":`Mold detection`,"mold.detection_desc":`Shows the mold risk in the room and reports it (recipients under Notifications).`,"mold.threshold":`Humidity from`,"mold.threshold_hint":`Warns when the room humidity stays above this. Apart from that, ThermalAccountant warns when the coldest spot of the wall gets too damp.`,"mold.insulation":`Wall insulation`,"mold.insulation_hint":`Used to estimate how cold the coldest spot of your exterior walls gets (corners, window reveals). Well insulated means new or renovated. If unsure, keep Standard. Needs an outdoor temperature.`,"mold.insulation_poor":`Uninsulated old building`,"mold.insulation_standard":`Standard`,"mold.insulation_good":`Well insulated`,"mold.sustained":`Warn after`,"mold.sustained_hint":`How long the risk has to last before ThermalAccountant warns.`,"mold.prevention":`Mold prevention`,"mold.prevention_desc":`Raises the heating target while there is a mold risk. Only in rooms that can heat.`,"mold.intensity":`Intensity`,"mold.intensity_light":`Light (+{delta}\xA0{unit})`,"mold.intensity_medium":`Medium (+{delta}\xA0{unit})`,"mold.intensity_strong":`Strong (+{delta}\xA0{unit})`,"mold.intensity_hint":`Warmer air makes cold spots on the wall drier. The stronger, the more heating energy. Light is usually enough.`,"card.mold_warning":`Mold risk`,"card.mold_critical":`Mold danger`,"card.mold_prevention":`Mold prevention +{delta}`,"room.mold_surface_rh":`Est. surface humidity: {value}`,"room.mold_surface_temp":`wall {value}`,"settings.intro.general":`Master switch for climate control.`,"settings.intro.sensors":`Outdoor temperature, outdoor humidity and weather forecast.`,"settings.intro.control":`How ThermalAccountant controls, and when it does not heat or cool because of the outdoor temperature.`,"settings.intro.presence":`When nobody is home, rooms go to eco or off.`,"settings.intro.vacation":`Lowers all rooms to one fixed temperature while you are away.`,"settings.intro.valve":`Moves thermostat valves that have not moved for a long time, so they do not get stuck.`,"settings.intro.compressor":`For indoor units on a shared outdoor unit or boiler: a minimum run and off time prevent constant on and off.`,"settings.intro.mold":`Warns of mold risk and can heat against it.`,"settings.intro.notifications":`Who gets a message when there is a mold risk.`,"settings.intro.learning":`How far each room's model is, pause learning and re-learn faster after changes.`,"settings.model_title":`Model complexity`,"settings.intro.model":`Which channels the thermal models learn and which of them serve.`,"settings.model_ceiling":`Model complexity`,"settings.model_level_1":`Core`,"settings.model_level_2":`Standard`,"settings.model_level_3":`Full`,"settings.model_level_3_src":`Full per-source`,"settings.model_level_4":`Structure`,"settings.model_level_5":`Response`,"settings.model_level_6":`Joint house`,"settings.model_level_7":`Weather`,"settings.model_ceiling_hint_1":`Core: every room models heat loss and the heater rates only. Sun, occupancy and ancillary heat stay folded into the loss rate.`,"settings.model_ceiling_hint_2":`Standard: rooms also learn the sun, occupancy and the AC's air lag. No ancillary heat channels.`,"settings.model_ceiling_hint_3":`Full: rooms additionally learn ancillary heat sources (the aggregate model, plus a per-device one where two to four sources are declared).`,"settings.model_ceiling_hint_4":`Structure: rooms also learn heat exchange through interior boundaries toward neighboring rooms and hallways.`,"settings.model_ceiling_hint_5":`Response: heat pumps lose capacity in extreme outdoor temperatures, and fresh runs settle into the room's mass before the air shows the full drive.`,"settings.model_ceiling_hint_6":`Joint house: boundary exchange is solved once per shared opening from both rooms' evidence, and serves only where it predicts better than the independent values.`,"settings.model_ceiling_hint_7":`Weather: rooms also learn how wind, humidity and rain or snow change envelope loss. Channels that add only noise collapse to zero; snow insulation and rain or melt temperature interactions are checked on their own even when the main effect is weak.`,"settings.model_auto_hint":`Each room serves the simplest model that predicts within one percent of its best. Every model keeps training, so switching levels loses nothing and flips back without a relearn.`,"settings.model_room":`Room`,"settings.model_serves":`Serving`,"settings.model_serving":`serving`,"settings.model_best":`best fit`,"settings.model_override":`Ceiling`,"settings.model_override_auto":`Global setting`,"settings.model_override_saved":`Complexity ceiling saved`,"settings.model_level":`Model`,"settings.model_channels":`Structure and channels`,"settings.model_mae":`Error`,"settings.model_r2":`Explained`,"settings.model_samples":`Samples`,"settings.model_loading":`Loading the ladder comparison…`,"settings.model_none":`No room has learned a model yet. The comparison fills in as rooms collect data.`,"settings.model_refresh":`Refresh`,"settings.model_status_serving":`serving`,"settings.model_status_trained":`trained`,"settings.model_status_warming":`learning`,"settings.model_status_capped":`capped`,"settings.model_status_not_built":`off`,"settings.intro.reset":`Deletes what was learned and the history. The room learns from scratch.`,"notifications.title":`Notifications`,"notifications.enabled":`Send notifications`,"notifications.enabled_hint":`Off: no mold messages, neither to the phone nor to the sidebar.`,"notifications.desc":`Without recipients the message appears in the Home Assistant sidebar.`,"notifications.recipients":`Recipients`,"notifications.add_target_label":`Add recipient`,"notifications.add_target_hint":`If your phone is not in the list, type its service by hand, e.g. notify.mobile_app_your_phone.`,"notifications.mold_off":`Mold detection is off, so ThermalAccountant reports nothing.`,"notifications.mold_off_prevention":`Mold detection is off. Messages only come when ThermalAccountant heats to prevent mold.`,"notifications.target_unnamed":`Unnamed device`,"notifications.target_person":`Person`,"notifications.target_when_always":`Always send`,"notifications.target_when_home":`Only when home`,"notifications.target_when_label":`When to send to {name}`,"notifications.target_person_missing":`Without a person the message is always sent.`,"notifications.cooldown":`Pause between messages`,"notifications.cooldown_hint":`Per room.`,"notifications.mold_prevention_notify":`Report when ThermalAccountant heats to prevent mold`,"notifications.mold_prevention_notify_hint":`A message as soon as the heating target is raised against mold.`,"room.section.heat_source":`Heat source`,"heat_source.toggle":`Choose heat source`,"heat_source.toggle_hint":`ThermalAccountant heats either with the radiators or with the AC, depending on the outdoor temperature. Far below the target both heat.`,"heat_source.primary_delta":`Gap to target`,"heat_source.primary_delta_hint":`Without an outdoor temperature, the radiators heat from this gap on, below it the AC. From twice this gap plus 0.3 K both heat, until the gap drops below this value again.`,"heat_source.outdoor_threshold":`AC above outdoor`,"heat_source.outdoor_threshold_hint":`Warmer outside, the AC heats; colder, the radiators.`,"heat_source.ac_min_outdoor":`AC never heats below`,"heat_source.ac_min_outdoor_hint":`Below this outdoor temperature only the radiators heat, to protect the device.`,"heat_source.summary_disabled":`Off: radiators and AC heat together`,"heat_source.summary_disabled_heat_only":`Off: only the radiators heat`,"heat_source.rule_outdoor":`AC above {temp} outside, else radiators`,"heat_source.rule_gap":`Radiators from {delta} below target, else AC`,"heat_source.both_from":`Both heat from {delta} below the target`,"heat_source.group_rules":`Which source heats`,"heat_source.help_title":`How ThermalAccountant picks the source`,"heat_source.help_body":`Only in rooms with a room sensor, a thermostat and an AC, and only while heating. With an outdoor temperature it alone decides: above the switch point the AC heats, below it the radiators. Without one, the radiators heat from the set gap to the target, the AC below it. From twice the gap plus 0.3 K both heat until the gap drops below the set value. Below the minimum outdoor temperature the AC never heats. With the price option, expensive power means radiators and cheap power the AC; at a normal price the rules above apply.`,"devices.type_info":`Thermostat for radiator valves and underfloor heating, AC for anything that cools or heats with air. This decides how ThermalAccountant drives the device.`,"devices.managed_note":`Without a room sensor every device regulates with its own sensor. Setpoint mode and valve control need a temperature sensor in the room.`,"devices.setpoint_mode_info":`Proportional: ThermalAccountant moves the device's setpoint and so controls how hard it heats or cools. Direct: the device gets the room's target temperature and regulates on its own.`,"devices.setpoint_offset_info":`Added to the room target before it goes to the device. If the device reads 2 degrees colder than your room sensor, enter -2.`,"devices.idle_info_trv":`What the thermostat gets when the room needs no heat. "Low setpoint" keeps it at its minimum instead of off, for wireless thermostats that fall asleep when off and then miss commands.`,"devices.idle_info_ac":`"Turn off" switches the device off. "Fan only" keeps the fan running. "Setback" leaves it on and moves the setpoint {delta} away from the room target, e.g. for multi-split systems.`,"devices.idle_fan_mode_info":`Fan speed while the idle device only runs its fan.`,"devices.setback_auto_off_info":`Switches the device off when it had nothing to do for an hour and ThermalAccountant does not need it in the next hour either. Only works once the room model has learned and controls predictively.`,"devices.group_valve":`Valve`,"devices.valve_direct_info":`ThermalAccountant sets the valve opening itself, e.g. to 30 %, instead of opening the valve fully. That is quieter and more even. Off: the thermostat controls the valve again.`,"devices.valve_opening_info":`The number entity Home Assistant uses to set the valve opening, e.g. valve_opening_degree. Leave it empty to hand the valve back to the thermostat.`,"devices.valve_closing_info":`The number entity for the closing degree, e.g. valve_closing_degree. It holds the valve at the set opening, whatever the thermostat wants. Filled in when it is named like the opening.`,"devices.valve_idle_opening_info":`The valve opening while the thermostat is not heating, e.g. idle_valve_position in Zigbee2MQTT.`,"devices.valve_closing_mode_info":`Most thermostats have a closing degree, e.g. the SONOFF TRVZB. The SONOFF TRV-ZBT has an idle opening instead. Pick the wrong one and its valve stays open when the room needs no heat.`,"devices.valve_protection_exclude":`Exclude from valve protection`,"devices.valve_protection_exclude_info":`Valve protection then leaves this valve alone. Useful for entities without a real valve, e.g. a virtual boiler.`,"devices.group_specs":`Nameplate specifications`,"devices.specs_hint":`Optional. Models the unit's efficiency (COP) and low-temperature capacity for price-aware planning. Blank fields keep the generic model.`,"devices.seer2":`SEER2`,"devices.seer":`SEER`,"devices.btu_heating":`Exterior compressor heating capacity`,"devices.btu_cooling":`Exterior compressor cooling capacity`,"devices.btu_head":`Head-unit capacity`,"devices.specs_head_unit":`Head unit`,"devices.specs_exterior_unit":`Exterior compressor`,"devices.shared_compressor_note":`Shared outdoor unit: these specs belong to {group} and apply to all its head units. Editing here updates every unit on it.`,"devices.low_temp_btu":`Heating at low-temp point`,"devices.low_temp_point":`Low-temp rating point`,"devices.min_operating_temp":`Min. operating temp`,"devices.inverter_type":`Compressor type`,"devices.inverter_type_unknown":`Not specified`,"devices.inverter_type_inverter":`Inverter`,"devices.inverter_type_fixed_speed":`Fixed speed`,"devices.inverter_type_dual_stage":`Dual-stage`,"devices.fuel_type":`Fuel type`,"devices.fuel_unknown":`Not specified`,"devices.fuel_electric":`Electric`,"devices.fuel_gas":`Gas`,"devices.fuel_oil":`Oil`,"devices.fuel_propane":`Propane`,"devices.heat_fuel":`Heating fuel`,"devices.heat_fuel_aux":`Aux heating fuel`,"devices.cool_fuel":`Cooling fuel`,"devices.fuel_heat_pump":`Heat pump`,"devices.fuel_heat_pump_ac":`Heat pump / AC`,"devices.fuel_resistance":`Resistance`,"devices.cool_eta_pct":`Cooling efficiency %`,"devices.heat_active":`Active for pricing`,"devices.heat_aux_active":`Aux active for pricing`,"devices.cool_active":`Active for pricing`,"devices.afue_95":`95%`,"devices.afue_90":`90%`,"devices.afue_85":`85%`,"devices.afue_80":`80%`,"devices.afue_75":`75%`,"devices.afue_70":`70%`,"devices.afue_65":`65%`,"devices.afue_60":`60%`,"devices.afue_55":`55%`,"devices.afue_50":`50%`,"devices.electric_heat_pump":`Heat pump (heat exchange)`,"devices.electric_resistance":`Resistance (eta = 1)`,"devices.fuel_dual":`Dual fuel (gas heat, electric cool)`,"devices.electric_unknown":`Not specified`,"devices.electric_type":`Electric heat type`,"devices.afue_pct":`AFUE`,"devices.burner_stages":`Burner stages`,"devices.burner_unknown":`Not specified`,"devices.burner_single":`Single-stage`,"devices.burner_two":`Two-stage`,"devices.burner_modulating":`Modulating`,"devices.group_coil_dry":`Evaporator drying`,"devices.coil_dry_info":`After cooling the fan keeps running for a while without cooling, so the evaporator dries and does not smell musty. "As global" follows Settings › Evaporator drying.`,"devices.coil_dry_inherit_on":`As global (on)`,"devices.coil_dry_inherit_off":`As global (off)`,"devices.coil_dry_minutes_info":`How long the device runs its fan after cooling.`,"devices.coil_dry_mode_info":`"Fan only" almost always fits. Pick "Dehumidify" only if the device's dry mode mainly runs the fan, else the compressor cools the fins down again.`,"devices.coil_dry_fan_mode_info":`Fan speed while drying. "Keep current speed" leaves the fan as it is.`,"devices.heating_system_type_scope":`Applies to all thermostats in this room.`,"roomcard.name":`ThermalAccountant room`,"roomcard.description":`Room status, quick choice for a temporary temperature, mode and comfort/eco values.`,"roomcard.no_area":`Choose a room in the card settings.`,"roomcard.loading":`Loading…`,"roomcard.unknown_room":`This room has no devices set up in ThermalAccountant.`,"roomcard.open_room":`Open in ThermalAccountant`,"roomcard.mode":`Mode`,"roomcard.temperatures":`Temperatures`,"roomcard.lower":`Lower {name}`,"roomcard.raise":`Raise {name}`,"roomcard.error_save":`Saving failed`,"roomcard.editor.area":`Room`,"roomcard.editor.hide_override":`Hide “Change the temperature for a while”`,"roomcard.editor.hide_mode":`Hide mode (auto, heat only, cool only)`,"roomcard.editor.hide_climate_control":`Hide climate control switch`,"roomcard.editor.hide_temperatures":`Hide comfort and eco temperatures`,"roomcard.paused":`paused`,"roomcard.editor.compact":`Compact layout`,"analytics.comfort_on_target":`On target`,"analytics.rhythm_show_day":`Show day`,"analytics.miss_deviation":`when off target: {value} on average`,"analytics.reason_group.override":`Target: temporary`,"analytics.reason_group.absence":`Target: away`,"analytics.reason_group.mold":`Target: mold protection`,"analytics.reason.override":`temporary change`,"analytics.reason.vacation":`vacation`,"analytics.reason.away":`nobody home`,"analytics.reason.vacant":`room empty`,"analytics.reason.mold":`mold protection`,"analytics.zoom_hint":`Drag across the chart to zoom, Ctrl + scroll to zoom in steps, Shift + scroll to move.`,"analytics.zoom_hint_touch":`Pinch to zoom, then move with one finger.`,"analytics.overshoot_heat":`then avg. {value} over target, at most {max}`,"analytics.overshoot_cool":`then avg. {value} under target, at most {max}`,"settings.price_waiting":`Reading the price source…`,"settings.price_unreadable":`The price source has no usable value right now. Rooms keep their schedule until it does.`,"settings.price_level_cheap":`cheap`,"settings.price_level_normal":`normal`,"settings.price_level_expensive":`expensive`,"settings.price_level_unknown":`not ranked yet`,"settings.price_now":`Now: {level}`,"settings.price_kind_forecast":`forecast for the next {hours} h`,"settings.price_kind_switch":`switch: on means cheap`,"settings.price_kind_history":`no forecast, ranked against the last {hours} h`,"settings.price_kind_history_learning":`no forecast, collecting prices ({hours} of {needed} h)`,"schedule.price_shift_label":`Follow the electricity price`,"schedule.price_shift_hint":`When electricity is cheap the target may rise a little, when it is expensive it may drop a little (cooling the other way round). This only helps if the room heats or cools with electricity (heat pump, AC, electric heater); with a gas or oil boiler it does nothing.`,"schedule.price_shift_off":`Off`,"heat_source.price_aware":`Follow the electricity price`,"heat_source.price_aware_hint":`Only useful when the radiators run on gas, oil or district heat: expensive power, the radiators heat; cheap power, the AC. On a cold day (below “AC above outdoor”) the AC then only takes gaps smaller than “Gap to target”; a larger one, such as heating up for the next comfort period, stays with the radiators. At a normal price the outdoor rule still decides. Far below the target both heat.`,"heat_source.price_aware_summary":`By electricity price`,"analytics.price":`Electricity price`,"analytics.price_heating":`Heating by price`,"analytics.price_cooling":`Cooling by price`,"analytics.price_shifted":`Target moved by the price for {value}`,"analytics.reason.price":`electricity price`,"activity.disabled":`The activity log is off. Switch it on under Settings → Control to see the decisions ThermalAccountant makes.`,"activity.empty":`No decisions logged in the last 24 hours.`,"activity.rooms_label":`Rooms`,"activity.kinds_label":`Event type`,"activity.all_rooms":`All rooms`,"activity.all_kinds":`Everything`,"activity.reason.schedule":`schedule`,"activity.kind.mode":`Mode`,"activity.kind.target":`Target`,"activity.kind.setpoint":`Device setpoint`,"activity.kind.reason":`Reason`,"activity.kind.window":`Window`,"activity.kind.rhc":`Optimizer`,"activity.kind.compressor":`Compressor`,"activity.kind.coil_dry":`Coil drying`,"activity.kind.price":`Price`,"activity.kind.presence":`Presence`,"activity.kind.override":`Temporary change`,"activity.kind.mold":`Mold`,"hero.price_charging":`Electricity cheap: target {value} to store heat`,"hero.price_coasting":`Electricity expensive: target {value} to save`,"hero.price_precooling":`Electricity cheap: target {value} to pre-cool`,"hero.control_off":`Climate control off`,"hero.price_mode_hold":`Price rule: {mode}`,"hero.price_mode_hold_detail":`The room waits in this mode until the rule window ends`,"card.state.heating":`Heating`,"card.state.cooling":`Cooling`,"card.state.paused":`Paused`,"card.state.off":`Off`,"card.hint.not_controlled":`Not controlled`,"card.hint.manual_hold":`In use — left as set on the device`,"card.hint.override_until":`{type} until {time}`,"card.hint.override_permanent":`{type} · permanent`,"card.hint.override_paused":`{type} paused while away`,"card.hint.vacant":`Room empty`,"card.hint.price_cheap":`Power cheap {delta}`,"card.hint.price_expensive":`Power expensive {delta}`,"card.hint.preheat":`Heating ahead for {temp} from {time}`,"card.hint.precool":`Cooling ahead for {temp} from {time}`,"card.hint.setback":`Setback, stays on`,"card.hint.setback_until":`Setback, off in {time} without demand`,"hero.setback_info":`The room needs no heating or cooling right now. Devices with the idle action "Setback" stay on in their mode with a lowered setpoint, so they can pick up again quickly. With "Turn off after an hour without demand" they switch off once the hour is over and ThermalAccountant does not need them in the next hour either.`,"card.control_off_global":`Climate control is off for all rooms`,"card.control_off_room":`Climate control is off for this room`,"card.measure_only":`Measuring only, no control`,"card.no_climate_hint":`Assign a thermostat or AC to this area in Home Assistant`,"card.not_set_up":`Not set up yet`,"card.set_up":`Set up`,"card.quick.schedule":`Schedule`,"card.quick.normal":`Normal`,"card.quick_label":`Quick choice for {name}`,"card.range_recent":`Last 6 h: {min} – {max}`,"panel.all_hidden":`All rooms are hidden.`,"panel.edit_rooms":`Arrange rooms`,"panel.edit.close":`Stop arranging`,"panel.edit.done":`Done`,"panel.edit.intro_wide":`Drag a card by the bar at its top, or select the bar and move it with the arrow keys. The eye hides a room.`,"panel.edit.intro_narrow":`Drag a room by its handle or move it through the menu. The eye hides a room.`,"panel.edit.hidden_count":`{count} hidden right now.`,"panel.edit.hidden":`Hidden`,"panel.edit.hide_room":`Hide {name}`,"panel.edit.show_room":`Show {name}`,"panel.edit.more":`More actions for {name}`,"panel.edit.move_earlier":`Move earlier`,"panel.edit.move_later":`Move later`,"panel.edit.open_room":`Open room`,"panel.edit.move_handle":`Move {name}: drag, or use the arrow keys`,"panel.edit.moved":`{name}: position {position} of {total}`,"panel.edit.footer":`Floors and area names come from Home Assistant; a display name set in the room only applies in ThermalAccountant.`,"panel.pill.label":`House summary`,"panel.pill.rooms":`Rooms`,"panel.pill.heating":`Heating`,"panel.pill.cooling":`Cooling`,"panel.pill.outdoor":`Outside`,"panel.pill.price":`Electricity`,"panel.pill.vacation_until":`Vacation until {date}`,"panel.pill.away":`Everyone away`,"panel.pill.mold":`Mold risk`,"detail.analytics":`Analytics`,"detail.analytics_sub":`How well the room held its target and what the model learned`,"detail.analytics_sub_outdoor":`Temperature history`,"detail.cancel":`Cancel`,"detail.control.on":`ThermalAccountant controls this room`,"detail.control.off":`Off: the devices keep their settings, ThermalAccountant only watches`,"detail.covers.add":`Add covers`,"detail.delete":`Remove room from ThermalAccountant`,"detail.delete_sub":`Settings, history and the learned model are deleted`,"detail.delete_title":`Remove room?`,"detail.delete_body":`ThermalAccountant stops controlling "{name}". Its settings, history and learned thermal model are deleted. The devices stay in Home Assistant.`,"detail.delete_confirm":`Remove`,"detail.delete_error":`The room could not be removed`,"detail.devices.add":`Add device`,"detail.devices.none_hint":`Without a device ThermalAccountant only measures here (temperature, humidity, mold risk). Add a thermostat or air conditioner to control the room.`,"detail.devices.count":`{count} devices`,"detail.devices.count_one":`1 device`,"detail.devices.unavailable":`Unavailable`,"detail.devices.in_room":`In this room`,"detail.devices.in_area":`Found in this area`,"detail.devices.add_suggestion":`Add to room`,"detail.devices.back":`All devices`,"detail.devices.mode":`Mode: {mode}`,"detail.devices.remove":`Remove from room`,"detail.devices.remove_confirm":`Remove {name} from the room? Its settings here will be lost.`,"detail.devices.remove_action":`Remove`,"detail.hero.device_setpoint":`Device at {value}`,"detail.hero.humidity":`{value} humidity`,"detail.hero.last_hours":`last 6 h`,"detail.hero.outdoor":`{value} outside`,"detail.more_info":`Details`,"detail.on":`On`,"detail.off":`Off`,"detail.open_room":`Open room`,"detail.override.label":`Change the temperature for a while`,"detail.override.duration":`For how long?`,"detail.override.control_off":`Climate control is off, ThermalAccountant is not setting the devices.`,"detail.override.until_change":`Until {time}`,"detail.override.apply":`Apply`,"detail.presence.global":`Everyone in the household`,"detail.reason.no_schedule":`No schedule`,"detail.reason.nobody_home":`Nobody home, eco`,"detail.reason.nobody_home_off":`Nobody home, devices off`,"detail.reason.permanent":`Until you end it`,"detail.reason.phase_until":`{phase} until {time}`,"detail.reason.until":`Until {time}`,"detail.reason.until_left":`Until {time} · {left} left`,"detail.rename":`Change display name`,"detail.rename_done":`Save name`,"detail.schedule.add":`Add schedule`,"detail.schedule.comfort_sub":`While the schedule is on`,"detail.schedule.comfort_sub_always":`Always, there is no schedule`,"detail.schedule.comfort_sub_home":`While someone is home`,"detail.schedule.eco_sub":`When {when}`,"detail.schedule.eco_sub_manual":`Only when you pick Eco`,"detail.schedule.when_schedule_off":`the schedule is off`,"detail.schedule.when_away":`nobody is home`,"detail.schedule.when_empty":`the room is empty`,"detail.schedule.preheat_sub":`Starts earlier so the room is warm when a warmer block begins`,"detail.schedule.preheat_precool_sub":`Starts earlier so the room is at the target when a block begins`,"detail.schedule.precool_sub":`Starts earlier so the room is cool when a cooler block begins`,"detail.schedule.follow_sub":`A temperature set on the device applies until the next schedule change`,"detail.schedule.follow_sub_no_schedule":`A temperature set on the device applies until you reset it`,"detail.schedule.follow_sub_hold":`A temperature set on the device applies for {time}`,"detail.schedule.follow_sub_perm":`A temperature set on the device applies until you change it back`,"detail.schedule.price_sub":`Target may move with the electricity price`,"detail.schedule.dialog_schedule":`Schedule`,"detail.schedule.dialog_temps":`Comfort & eco`,"detail.price.shift_label":`Target may move by up to`,"detail.price.level_now":`Price right now`,"detail.price.shift_now":`Shift right now`,"detail.price.shift_none":`none`,"detail.price.info":`The price never shifts a temporary temperature, vacation, absence or empty rooms. Analytics still judges comfort against the schedule.`,"detail.energy.store_label":`Charge cheap, coast expensive`,"detail.energy.store_hint":`Relaxes the target while the tariff is expensive and pre-heats cheap hours ahead of it, so the room drifts back onto its comfort target exactly when the expensive stretch ends. Never outside the consent band, and a manual override is left untouched.`,"detail.sensors.add":`Add sensor`,"detail.sensors.temperature":`Room temperature`,"detail.sensors.no_temperature":`No ranked source: the devices control themselves (Managed)`,"detail.sensors.humidity":`Humidity`,"detail.sensors.window":`Window / door`,"detail.sensors.occupancy":`Occupancy`,"detail.sensors.open":`Open`,"detail.sensors.closed":`Closed`,"detail.sensors.occupied":`Occupied`,"detail.sensors.free":`Empty`,"settings.group.attention":`Needs attention`,"settings.group.operation":`Operation`,"settings.group.control":`Control logic`,"settings.group.protection":`Protection`,"settings.group.more":`More`,"settings.back":`Back to settings`,"settings.load_error":`The settings could not be loaded. Nothing is changed until they load.`,"common.retry":`Try again`,"common.remove_named":`Remove {name}`,"common.move_up_named":`Move {name} up`,"common.move_down_named":`Move {name} down`,"common.clear_selection":`Clear selection`,"common.close":`Close`,"common.undo":`Undo`,"common.info":`More information`,"common.help":`Show help`,"tou.enabled":`Enable Time-of-Use awareness`,"tou.enabled_hint":`Shape room targets by tariff tier and pre-condition in cheap windows.`,"tou.source":`Tariff source`,"tou.source_hint":`ThermalAccountant reads whatever you bind here. Pick one source for the current tier and one for planning ahead — anything bound but not selected is kept, just ignored.`,"tou.tier_from":`Current tier from`,"tou.rate_entity":`Cost sensor`,"tou.period_entity":`Period sensor`,"tou.rate_aux_hint":`Optional here: feeds the energy rate sensors and price-weighted planning; the tier still comes from the selected source.`,"tou.thresholds":`Cost thresholds`,"tou.thresholds_hint":`Only needed when no period sensor/flags are bound. Rates at/above each value classify as that tier; rates at/below the ultra-low value classify as ultra-low.`,"tou.peak_threshold":`Peak from`,"tou.mid_threshold":`Mid-peak from`,"tou.ultra_threshold":`Ultra-low up to`,"tou.flags_hint":`Automations that toggle one boolean per tariff period.`,"tou.future_from":`Plan the tariff future from`,"tou.next_change_entity":`Next change sensor`,"tou.next_rate_entity":`Next change rate sensor`,"tou.next_rate_hint":`The rate is mapped to a tier by the cost thresholds, like the cost-sensor source. When the next-period price cannot be placed without thresholds, bind the next-period name sensor below instead. Using an intermediary helper or calendar with custom rules can reduce exposure to provider failures.`,"tou.next_period_entity":`Next period name sensor`,"tou.next_period_hint":`For providers that publish the name of the period that follows (e.g. Hydro One's "next peak": "ulo_mid_peak"). ThermalAccountant reads it with the same wording recognition as the current period, so it learns the coming tier without cost thresholds. Leave empty if your provider has no such sensor.`,"tou.next_change_tier":`Tier after the next change`,"tou.next_change_tier_hint":`Which tier the change leads into — the sensor only gives the time. For a "next peak starts" sensor pick Peak. "Not set" disables the lookahead.`,"tou.not_set":`Not set (no lookahead)`,"tou.clear":`Clear`,"tou.add_calendar":`Add calendar`,"tou.rate_windows":`Manual tariff windows`,"tou.rate_windows_hint":`An alternative to calendar entities: each row applies its rate between two times on the selected days (no day ticked = every day; an end before the start runs past midnight). Rates map to tiers with the same cost thresholds.`,"tou.add_window":`Add window`,"tou.win_rate":`Rate`,"tou.win_start":`Starts at`,"tou.win_end":`Ends at`,"tou.dic_title":`Tiers as your source feeds them`,"tou.dic_hint":`Confirm ThermalAccountant reads the tariff you expect: prices are pulled live from your bound sources whenever you open this view; when a cost source is down the last valid price is kept (marked last known).`,"tou.dic_not_running":`Waiting for the first update cycle to read your tariff sources.`,"tou.dic_now":`now`,"tou.dic_next_badge":`next`,"tou.dic_no_price":`no price`,"tou.dic_last_known":`last known`,"tou.dic_now_label":`Now:`,"tou.dic_next_label":`next:`,"tou.dic_cutoff_hint":`≥ marks a configured cost threshold, not a price; (last known) marks the persisted value used while a cost source is unavailable.`,"tou.dic_unmapped_title":`Vocabulary ThermalAccountant could not place`,"tou.dic_unmapped_hint":`Assign each period name to its tier; the mapping applies from the next update on.`,"tou.dic_assign":`Assign to tier`,"tou.dic_remove_alias":`Assigned by you — click to remove`,"tou.src.rate":`Cost sensor`,"tou.src.period":`Period sensor`,"tou.src.flags":`Period flags`,"tou.src.rate_desc":`Pick this when you have a numeric price but no period text (Tibber, Nord Pool, spot rates, or a price you maintain yourself). Cost thresholds below decide which price counts as peak, mid or ultra-low.`,"tou.src.period_desc":`Pick this when an integration names the active tariff period for you (e.g. Hydro One's active-peak sensor). Words like on-peak, mid-peak, off-peak and overnight are recognized automatically.`,"tou.src.flags_desc":`Fallback for automations that toggle one boolean per tariff period. Tells ThermalAccountant what is active now — nothing about what comes next.`,"tou.lk.calendar":`Tariff calendars`,"tou.lk.next_rate":`Next-change rate sensor`,"tou.lk.next_change":`Next-change sensor`,"tou.lk.none":`No future view`,"tou.lk.calendar_desc":`Recommended. Bind a calendar per tier and ThermalAccountant sees the entire tariff timeline: pre-conditioning fills the room before a peak, coast rules carry it through, exactly at the event boundaries. Works with the built-in Local Calendar — no automations required.`,"tou.lk.next_rate_desc":`Pick this when your provider publishes the price of the period that starts at the next change (a "next rate" sensor). ThermalAccountant classifies that rate with the cost thresholds below to learn which tier is coming; the change time still comes from the next-change timestamp.`,"tou.lk.next_change_desc":`For integrations that only say when the next change starts (e.g. Hydro One's "next peak starts"). ThermalAccountant sees one boundary ahead: it plans to stop or start conditioning there, but nothing beyond. Bind the sensor and pick the tier the change leads into.`,"tou.lk.none_desc":`Shaping only: targets ease while an expensive tier is active and rise during cheap ones, but nothing is pre-conditioned or coasted, because ThermalAccountant can't see the boundaries ahead.`,"tou.tier.peak":`Peak (expensive)`,"tou.tier.mid":`Mid-peak`,"tou.tier.off":`Off-peak`,"tou.tier.ultra_low":`Ultra-low (cheap)`,"tou.day.mon":`Monday`,"tou.day.tue":`Tuesday`,"tou.day.wed":`Wednesday`,"tou.day.thu":`Thursday`,"tou.day.fri":`Friday`,"tou.day.sat":`Saturday`,"tou.day.sun":`Sunday`,"tou.dic_next_hint_no_tier":`The future view is bound but nothing says which tier comes next — pick the tier, or bind the next-period name sensor.`,"tou.dic_next_hint_no_time":`The next-change sensor gave no timestamp (it answered a period name). The coming tier and price show without the time — bind the provider's "next change starts" sensor for the clock.`,"tou.dic_next_hint_no_price":`The next tier is known but no next-period price is available yet; ThermalAccountant will fall back to its last known value for that tier.`,"tou.schedule_title":`Energy price rules`,"tou.schedule_enabled_label":`Enable energy price rules for this room`,"tou.schedule_hint":`Temporary target overrides anchored on a tariff period instead of the clock. The normal schedule and all other rules keep controlling heating and cooling — a row only bends the target while it holds.`,"tou.schedule_empty":`No rows yet. Add one below.`,"tou.schedule_off_hint":`The energy price rules are switched off for this room — its rules stay saved, they just do not act.`,"tou.row_priority_note":`When two rules steer the same side and their windows overlap, the lowest rule wins — drag the handle or use the arrows to reorder.`,"tou.rule_missing":`This row's rule no longer exists — remove the row or add the rule again.`,"tou.row_up":`Move up`,"tou.row_down":`Move down`,"tou.override_delete":`Remove`,"tou.override_enabled":`Row enabled`,"tou.override_name":`Name`,"tou.override_name_hint":`Pick an existing name to switch this row to that shared rule; type a new one to rename (a fresh name forks a copy for this room).`,"tou.rename_hint":`Renaming forks a copy for this room — unless the name matches an existing rule, then both become one shared rule.`,"tou.rule_used_in":`Used in {count} rooms — changes apply to all of them.`,"tou.override_action_label":`Action`,"tou.override_action.set":`Override target temperature to`,"tou.override_action.raise":`Increase target temperature temporarily by`,"tou.override_action.lower":`Decrease target temperature temporarily by`,"tou.override_action.arrive":`Reach target temperature by time`,"tou.override_action.change_mode":`Change mode to`,"tou.change_mode_hint":`Each side picks the mode the room runs for this window. Fan only, dry and device auto stop heating/cooling and park the devices, Off switches them off, heat/cool/auto keep the side running. A blank side leaves that side alone. A mode you pick by hand ends the hold for the rest of the window.`,"tou.side_unchanged":`Unchanged`,"tou.override_tier":`Time of use`,"tou.tier_any":`Any tier`,"tou.override_edge_label":`Anchor`,"tou.override_edge.start":`Period starts`,"tou.override_edge.end":`Period ends`,"tou.override_side.heat":`Heating`,"tou.override_side.cool":`Cooling`,"tou.value_fixed":`Fixed`,"tou.value_comfort":`Comfort`,"tou.value_eco":`Eco`,"tou.override_sides_hint":`Each side can steer a fixed temperature or aim at the room's own Comfort or Eco target. Leave a side blank to skip this row in that mode — a heating-only row never touches cooling.`,"tou.arrive_mode_label":`Arrive`,"tou.arrive_mode.coast":`when a period ends`,"tou.arrive_mode.time":`at a time of day`,"tou.charge_during":`Charge during`,"tou.coast_through":`Coast through`,"tou.override_arrive_at":`Arrive by (HH:MM)`,"tou.arrive_model_note":`The temperature the room must have at the period change is derived from the learned room model, so the room coasts to the target exactly at the arrival time. Until the model is confident, the row holds the flat target.`,"tou.override_until_label":`Holds`,"tou.override_until.tier_window":`Until the next period change`,"tou.override_until.minutes":`For a fixed duration`,"tou.override_until.clock":`Until a wall-clock time`,"tou.override_minutes":`Minutes`,"tou.override_clock":`Until (HH:MM)`,"tou.override_days":`Boundary weekdays`,"tou.override_days_hint":`Only rows whose tier change falls on a ticked day fire. Nothing ticked = every day.`,"tou.override_between_from":`Boundary after (HH:MM)`,"tou.override_between_to":`Boundary before (HH:MM)`,"tou.override_between_hint":`Optional: only fire when the change itself happens inside this time range.`,"tou.save_stage_hint":`Changes are staged — they apply when you collapse this row.`,"tou.save_button":`Save`,"tou.discard_unnamed":`This rule has no name — rules need one. Discard the changes to it?`,"tou.discard_new_rule":`This rule has no name yet — rules need one. Discard it?`,"tou.pick_rule":`Add a row`,"tou.pick_rule_hint":`Copying reuses an existing shared rule (an edit propagates to every room using it); a new rule belongs to this room until another references it.`,"tou.new_rule":`New rule`,"tou.override_arrive_by":`reach by`,"tou.arrive_coast_end":`by the period's end`,"tou.override_until.minutes_short":`for`,"tou.override_until.clock_short":`until`,"tou.fine_tune":`Fine-tune (optional)`,"tou.fine_tune_hint":`The defaults suit typical TOU tariffs. Open to adjust the store limits and price weighting.`,"tou.shaping":`Store limits`,"tou.shaping_hint":`The band no target may leave, the largest swing the store layer may take around the schedule, and the minimum savings that must justify even trying. The room card can adjust the band and the swing.`,"tou.col_heating":`Heating`,"tou.col_cooling":`Cooling`,"tou.both_steps":`Store layer bounds:`,"tou.clamp_min":`Never below`,"tou.clamp_max":`Never above`,"tou.swing":`Max deviation (swing)`,"tou.min_savings":`Min % savings`,"tou.min_savings_hint":`Storing starts only when the cheap window is at least this much below the expensive one. 50% means the cheap price is half.`,"tou.price_weighting":`Price-weighted planning`,"tou.price_weighting_hint":`The RHC charges rooms in cheap blocks and stops at tier changes, coasting through expensive ones on stored heat.`,"tou.arrive_solver":`Segment solver for pre-charging`,"tou.arrive_solver_hint":`Plans arrive and store targets segment by segment across tariff boundaries: precharge in cheap windows, trickle through expensive ones, and land on time. Off keeps the classic single back-cast.`,"tou.cop_weighting":`Efficiency-aware (COP) pricing`,"tou.cop_weighting_hint":`Weights each block by the heat pump's efficiency at that hour's outdoor temperature, using the nameplate specs on the room's device tiles when set.`,"tou.fuel_prices":`Fuel prices`,"tou.fuel_prices_hint":`Cost per input kWh for fuel-burning devices, on the same scale as electricity. Conversions: $/GJ / 3.6, $/therm / 29.3, $/m³ gas / 10.5.`,"tou.fuel_gas":`Natural gas`,"tou.fuel_oil":`Heating oil`,"tou.fuel_propane":`Propane`,"tou.limits_note":`Swing up to {swing} {unit} around the schedule; targets stay inside {hmin}–{hmax} {unit} heating and {cmin}–{cmax} {unit} cooling.`,"tou.room_limits_title":`Room limits`,"tou.room_limits_hint":`Blank fields inherit the global limits (Settings → Energy price).`,"tou.limit_heat_min":`Heating never below`,"tou.limit_heat_max":`Heating never above`,"tou.limit_cool_min":`Cooling never below`,"tou.limit_cool_max":`Cooling never above`,"tou.limit_swing":`Max swing`,"tou.sources_title":`Other energy sources / tiers`,"tou.sources_hint":`Add sensor-driven periods the grid tariff cannot describe — a generator burning gas, solar production, grid-export credit. Each carries its own price and behaves like a tariff period: it overrides the grid tier while its sensor holds, and rules can anchor on its start and end. Listed order = priority. The grid tariff keeps being tracked underneath.`,"tou.sources_cost_hint":`Prices are per kWh in your unit (0 for self-consumed solar, negative for export credit; blank inherits the average of the known costs). A price below that average invites pre-conditioning; above it invites load-shifting away.`,"tou.source_add":`Add energy tier`,"tou.source_default_name":`New energy tier`,"tou.source_name":`Name`,"tou.source_entity":`Sensing entity`,"tou.source_delete":`Remove energy tier`,"tou.source_kind":`Holds while`,"tou.source_kind.binary_on":`Sensor is on`,"tou.source_kind.numeric_above":`Value is above`,"tou.source_kind.numeric_below":`Value is below (negative grid value = export)`,"tou.source_kind.state":`State is one of`,"tou.source_threshold":`Threshold`,"tou.source_states":`States (comma-separated, e.g. Running, Exercising)`,"tou.source_for":`For at least`,"tou.source_cost":`Cost per kWh`,"tou.source_enabled":`Active`,"settings.tou_title":`Energy price`,"settings.intro.tou":`Pick where ThermalAccountant reads electricity prices, and let rooms charge up in cheap hours and coast through expensive ones.`,"settings.orphans_restore_hint":`Create the area again under its original name and the room continues where it left off. Delete a room here if you no longer need it.`,"settings.intro.coil_dry":`After cooling the fan keeps running for a while so the evaporator dries and does not smell musty.`,"settings.summary.off":`Off`,"settings.summary.general_on":`On · controls {count} rooms`,"settings.summary.general_on_one":`On · controls 1 room`,"settings.summary.general_off":`Off · devices regulate themselves`,"settings.summary.vacation_until":`On · {temp} until {date}`,"settings.summary.vacation_open":`On · {temp}, no end date`,"settings.summary.presence":`On · {count} people · away: {action}`,"settings.summary.presence_one":`On · 1 person · away: {action}`,"settings.summary.presence_none":`On · nobody selected yet`,"settings.summary.away_eco":`eco`,"settings.summary.away_off":`off`,"settings.summary.control_rhc":`Predictive (RHC)`,"settings.summary.control_simple":`Simple (on/off)`,"settings.summary.outdoor":`Outdoor {value}`,"settings.summary.outdoor_waiting":`Outdoor sensor has no value`,"settings.summary.weather":`Weather: {name}`,"settings.summary.not_set_up":`Not set up`,"settings.summary.price_unreadable":`No usable value right now`,"settings.summary.tou_enabled":`Energy price active`,"settings.summary.learning_no_rooms":`No rooms yet`,"settings.summary.learning_all":`Learning in all {count} rooms`,"settings.summary.learning_all_one":`Learning in 1 room`,"settings.summary.learning_paused_all":`Paused in all rooms`,"settings.summary.learning_some":`{paused} of {count} rooms paused`,"settings.summary.mold_detect":`Warns from {value}`,"settings.summary.mold_prevent":`prevention +{delta}`,"settings.summary.valve_on":`On · every {days} days`,"settings.summary.compressor_none":`No groups`,"settings.summary.groups":`{count} groups`,"settings.summary.groups_one":`1 group`,"settings.summary.devices":`{count} devices`,"settings.summary.devices_one":`1 device`,"settings.summary.coil_dry_on":`On · {time} after cooling`,"settings.summary.notify":`On · {count} recipients`,"settings.summary.notify_one":`On · 1 recipient`,"settings.summary.notify_none":`On · HA sidebar only`,"settings.summary.reset":`Delete what rooms have learned`,"settings.summary.orphans":`{count} rooms: {names}`,"settings.summary.orphans_one":`1 room: {names}`,"analytics.room":`Room`,"analytics.range":`Time range`,"analytics.rhythm_view":`View`,"analytics.price_shifted_short":`Target shifted by the price`,"analytics.stage_data":`Collect data`,"analytics.stage_data_sub":`Watch idle times and heating or cooling runs`,"analytics.stage_data_sub_heat":`Watch idle times and heating runs`,"analytics.stage_data_sub_cool":`Watch idle times and cooling runs`,"analytics.stage_data_wait":`Idle times recorded, heating or cooling runs still missing`,"analytics.stage_data_wait_heat":`Idle times recorded, heating runs still missing`,"analytics.stage_data_wait_cool":`Idle times recorded, cooling runs still missing`,"analytics.stage_learn":`Learn the room`,"analytics.stage_learn_sub":`Heat loss, heating and cooling power, sun`,"analytics.stage_learn_sub_heat":`Heat loss, heating power, sun`,"analytics.stage_learn_sub_cool":`Heat loss, cooling power, sun`,"analytics.stage_control":`Control predictively`,"analytics.stage_control_sub":`Plans ahead: starts in time, does not overshoot`,"analytics.stage_control_simple":`Off: simple on/off control is selected in the settings`,"analytics.stage_control_managed":`Needs a temperature source; the devices' own sensors can be ranked - until then they control themselves`,"analytics.stage_state_done":`done`,"analytics.stage_state_current":`current step`,"analytics.stage_state_todo":`not yet`,"analytics.stage_state_off":`not used`,"analytics.now_title":`Predictive control running`,"analytics.now_sub":`Right now at {room} inside and {outdoor} outside, according to the learned model:`,"analytics.now_heat":`Heat up by {delta}`,"analytics.now_cool":`Cool down by {delta}`,"analytics.now_minutes":`≈ {time}`,"analytics.now_not_enough":`not possible right now`,"analytics.now_drift":`Without heating or cooling`,"analytics.now_drift_heat":`Without heating`,"analytics.now_drift_cool":`Without cooling`,"duration.minutes":`{n} min`,"duration.hours":`{n} h`,"duration.hours_minutes":`{h} h {m} min`,"sensors.temp_info":`ThermalAccountant measures the room through ranked sources: dedicated sensors and the devices' own sensors alike. The first that reported is the truth; the unit's reading is corrected by the learned head offset. Without any ranked source the devices regulate themselves (Managed).`,"sensors.full_control_note":`Full Control: ThermalAccountant regulates by this sensor. Without it the devices regulate on their own again.`,"sensors.device_sensor":`Sensor in the device`,"sensors.device_sensor_unlearned":`Sensor in the device (offset not learned yet)`,"sensors.device_sensor_note":`ThermalAccountant controls by the device's own sensor. It measures the air at the unit's own spot; where the room carries a second instrument, the learned head offset converts between the two. On its own, the unit's reading is the room's temperature and a dependable source.`,"sensors.outdoor_note":`Only measured and shown, nothing is controlled.`,"sensors.outdoor_no_temperature":`No sensor yet`,"sensors.humidity_info":`Shows the humidity and is needed for the mold warning. Without a sensor the room gets no mold warning.`,"sensors.window_info":`While a window or door is open, ThermalAccountant pauses heating and cooling in this room.`,"sensors.window_open_delay_info":`How long a window has to be open before ThermalAccountant pauses. A short opening then interrupts nothing.`,"sensors.window_close_delay_info":`How long ThermalAccountant waits after closing before it heats or cools again.`,"sensors.occupancy_info":`Motion or presence sensors in the room. ThermalAccountant uses them to learn how much heat people add and can switch an empty room to eco.`,"sensors.occupancy_eco_info":`When all sensors report the room empty for longer than the delay, eco applies until someone is back. The room then only warms up once someone is in it. A temporary temperature, vacation and presence come first.`,"sensors.occupancy_eco_delay_info":`How long all sensors have to report nothing before eco applies (5 to 240 minutes).`,"sensors.occupancy_manual_info":`While the room is used, the device belongs to whoever is there: ThermalAccountant sends nothing — schedule, price rules and the window wait pause, and the remote rules. Mold protection still steps in when the risk is real, and control returns once the room has stayed empty for the delay.`,"sensors.occupancy_manual_delay_info":`How long all sensors have to report nothing before ThermalAccountant commands the room again (1 to 240 minutes). A movement restarts the wait.`,"sensors.none_assigned":`None assigned yet.`,"sensors.use_instead":`Use instead`,"sensors.choose_other":`Choose another entity`,"sensors.choose":`Choose an entity`,"sensors.add_backup":`Add as backup`,"sensors.calibration":`Calibration`,"sensors.calibration_info":`Degrees added to this sensor's reading before ThermalAccountant uses it. Learned corrections apply on top. With no offset of your own the field shows the one in force; emptying it discards the learned correction too.`,"sensors.calibration_hint":`(+ or - offset)`,"sensors.learned_reset_done":`Discarded the learned correction for {name}.`,"sensors.learned_reset_failed":`Could not reset the learned correction.`,"sensors.calibrate_from":`Calibrate from`,"sensors.calibrate_from_clear":`No reference (offset only)`,"sensors.calibrate_from_stale":`no fresh reading`,"sensors.calibrate_from_note":`({offset} from {name})`,"sensors.reported_ago":`reported {time} ago`,"sensors.reported_now":`reported just now`,"sensors.no_report":`no recent report`,"sensors.calibrate_from_info":`Sets this reading to match the chosen source now, then keeps learning against it while it reports. The reference must have reported within the last few minutes.`,"sensors.auto_calibrate":`Automatic calibration`,"sensors.auto_calibrate_info":`Quietly measure the instruments in this group against the group's truth and correct them automatically. A source can only be calibrated against another source of the same type. Switching this off applies every learned correction as zero until it goes back on.`,"sensors.frozen_check":`Suspend stuck sensors`,"sensors.frozen_check_info":`A source in this group that holds its number for the stall window while another source of the same type moves is a replayed or dead reading: it is suspended, the next ranked one in the group takes over, and a notification fires. It returns on its own the moment it changes again. Temperature also needs continuous heating or cooling away from target; freezing exactly on target is equilibrium and never suspended.`,"sensors.suspended":`suspended`,"sensors.suspended_reason":`suspended: {reason}`,"sensors.source_active":`Currently controlling from: {source}`,"sensors.source_backup":`Backup sensor`,"sensors.source_cache":`Last reading (sensor lost)`,"sensors.source_none":`No usable temperature source`,"sensors.src_table_title":`Sources right now`,"sensors.src_age":`{age} min`,"detail.hero.source_backup":`Backup sensor in use`,"detail.hero.source_cache":`Sensor lost - holding last reading`,"common.remove":`Remove`,"sensors.help":`ThermalAccountant suggests the sensors of the room's area. The search under each group also takes a sensor from another area. What a sensor does is explained at the group's info icon.`,"common.decrease":`Decrease`,"common.increase":`Increase`,"schedule_editor.add_block":`Add block`,"schedule_editor.add_existing":`Add existing schedule helper`,"schedule_editor.admin_notice":`Only administrators can change schedules, read-only here.`,"schedule_editor.all_days":`All`,"schedule_editor.block_deleted":`Block {day} {range} deleted`,"schedule_editor.clear_day":`Clear day`,"schedule_editor.comfort_hint":`Uses the comfort temperature of each room ({rooms}).`,"schedule_editor.comfort_hint_plain":`Uses the room's comfort temperature.`,"schedule_editor.conflict":`This schedule was changed elsewhere in the meantime. It now shows that version, your last change was not saved.`,"schedule_editor.cool_above":`Cool above`,"schedule_editor.heat_below":`Heat to`,"schedule_editor.target":`Target temperature`,"schedule_editor.copied":`{day} copied to {count} days`,"schedule_editor.copied_one":`{day} copied to 1 day`,"schedule_editor.copy_body":`The chosen days get the blocks of {day}. What they had before is replaced.`,"schedule_editor.copy_confirm":`Copy`,"schedule_editor.copy_day":`Copy day to…`,"schedule_editor.copy_replaces":`{count} blocks, will be replaced`,"schedule_editor.copy_replaces_one":`1 block, will be replaced`,"schedule_editor.copy_source":`Source`,"schedule_editor.copy_title":`Copy {day}`,"schedule_editor.create":`Create new schedule`,"schedule_editor.create_confirm":`Create`,"schedule_editor.day_actions":`Actions for {day}`,"schedule_editor.day_cleared":`{day} cleared`,"schedule_editor.day_full":`There is no room left for a block on this day.`,"schedule_editor.delete":`Delete schedule`,"schedule_editor.delete_block":`Delete`,"schedule_editor.delete_body":`“{name}” is deleted in Home Assistant. Automations that use it stop working.`,"schedule_editor.delete_body_rooms":`It is also removed from these rooms: {rooms}.`,"schedule_editor.delete_effect_comfort":`No schedule is left in {rooms}, so comfort applies there all the time.`,"schedule_editor.delete_effect_next":`In {room}, “{name}” applies from then on.`,"schedule_editor.delete_confirm":`Delete`,"schedule_editor.delete_only_here_hint":`To stop using it only in {room}, choose “Remove from {room} only”.`,"schedule_editor.delete_selector_note":`In {rooms} the next schedule moves up. The switch entity then picks a different schedule than before.`,"schedule_editor.delete_selector_last":`Where the switch entity in {rooms} points to this schedule, comfort applies all the time afterwards.`,"schedule_editor.delete_sub":`Deletes the helper in Home Assistant`,"schedule_editor.delete_sub_shared":`Deletes the helper in Home Assistant, also for {rooms}`,"schedule_editor.delete_title":`Delete schedule?`,"schedule_editor.drag_hint":`Drag on free space for a new block, drag a block to move it, drag its edges to change the time. A click opens it.`,"schedule_editor.edit":`Edit`,"schedule_editor.empty_day":`No block`,"schedule_editor.error_before_start_midnight":`The end is before the start. Past midnight it takes two blocks: until 24:00 and from 00:00 on {day}.`,"schedule_editor.error_empty":`Start and end are the same.`,"schedule_editor.error_overlap":`Overlaps the block {range}.`,"schedule_editor.from":`From`,"schedule_editor.to":`To`,"schedule_editor.keyboard_hint":`Keyboard: pick a block with Tab, arrow keys move it by 15 minutes, with Shift they change the end. Enter edits, Delete removes. Add blocks through the day's menu.`,"schedule_editor.keys_both":`Own temperatures are stored as a heating and a cooling value. Rooms that only heat or only cool use their side.`,"schedule_editor.load_error":`Could not load the schedule: {error}`,"schedule_editor.not_found":`The schedule {entity} no longer exists in Home Assistant.`,"schedule_editor.create_error":`The schedule could not be created.`,"schedule_editor.name":`Name`,"schedule_editor.name_kept":`Name missing. Until you enter one it stays "{name}".`,"schedule_editor.no_block_eco":`No block: eco`,"schedule_editor.no_block_off":`No block: off`,"schedule_editor.own":`Own`,"schedule_editor.own_title":`Own temperature`,"schedule_editor.own_legend":`the warmer, the stronger`,"schedule_editor.own_legend_cool":`the cooler, the stronger`,"schedule_editor.remove_here":`Remove from {room} only`,"schedule_editor.save_error":`Saving failed: {error}`,"schedule_editor.shared_notice":`Also used by {rooms}. Changes apply there too.`,"schedule_editor.split":`Split over two days`,"schedule_editor.split_blocked":`{day} already has a block in that time. Make room there first.`,"schedule_editor.split_done":`Split over {day} and {next}`,"schedule_editor.start_with":`Start with`,"schedule_editor.temperature":`Temperature`,"schedule_editor.today":`today`,"schedule_editor.tpl_empty":`Empty`,"schedule_editor.tpl_split":`Weekday mornings and evenings`,"schedule_editor.tpl_split_sub":`Mon–Fri 6:00–8:30 and 17:00–22:30, weekend 8:00–23:00`,"schedule_editor.tpl_day":`Daytime`,"schedule_editor.tpl_day_sub":`Every day 7:00–22:00`,"schedule_editor.tpl_home":`Working from home`,"schedule_editor.tpl_home_sub":`Mon–Fri 7:00–22:00, weekend 8:00–23:00`,"schedule_editor.undo_stale":`Can’t undo anymore, the day was changed since.`,"schedule_editor.unused":`Not used by any room yet`,"schedule_editor.used_by":`Used by`,"schedule_editor.view":`View`,"schedule_editor.week":`Week`,"schedule_editor.weekdays":`Weekdays`,"schedule_editor.weekend":`Weekend`,"schedule_editor.yaml_notice":`Set up in YAML, read-only here. Change it in the YAML file, then reload schedules in Home Assistant.`,"error.connection_lost":`No connection to Home Assistant. Try again once it is back.`,"error.unknown":`Unknown error`,"error.timeout":`Home Assistant did not answer in time. Try again.`,"error.unauthorized":`Only administrators can change this.`,"error.not_found":`This no longer exists. Reload the page.`,"error.invalid_format":`A value is out of its allowed range and was not saved.`,"error.no_coordinator":`ThermalAccountant is still starting. Try again in a moment.`,"error.no_model":`This room has no learned model yet.`,"error.invalid_entity":`ThermalAccountant's own entities cannot be used as a device or sensor.`,"error.duplicate_entity":`A device is listed twice.`,"error.duplicate_group_id":`Two compressor groups have the same ID.`,"error.invalid_member":`Only climate entities can be group members.`,"error.duplicate_member":`A device can only be in one compressor group.`,"error.invalid_master_entity":`The main device must be a climate entity.`,"error.master_in_members":`The main device cannot also be a member of its group.`,"error.master_is_other_member":`The main device is a member of another group.`,"error.duplicate_master":`A main device can only belong to one group.`,"error.invalid_action_script":`The action must be a script entity.`,"error.schedule_no_entity":`The schedule was created, but Home Assistant has not listed it yet. Reload the page.`,"settings.save_error":`Not saved: {error}`,"settings.learning_switch":`Learning`,"settings.learning_state.managed":`Learns along, confidence {confidence}. Without a room sensor the device controls itself`,"settings.learning_state.simple":`Learns, confidence {confidence}. Simple control does not use the model`,"settings.boost_done":`{room} now re-learns faster.`,"settings.reset_done":`{room} reset, the model learns from scratch.`,"settings.reset_done_history":`History of {room} deleted.`,"settings.reset_all_done":`All rooms reset, the models learn from scratch.`,"settings.summary.notify_no_source":`On, but mold detection is off`,"vacation.switch":`Lower all rooms`,"presence.switch":`Follow presence`,"coil_dry.switch":`Dry after cooling`,"detail.sensors.co2":`CO₂`,"detail.sensors.voc":`VOC`,"detail.sensors.ventilation":`Ventilation`,"sensors.co2_info":`A CO₂ sensor (ppm) tells when the air is stale. ThermalAccountant then shows a hint, switches a binary sensor for your own automations and can switch a ventilation unit on.`,"sensors.voc_info":`A VOC sensor reacts to cooking, cleaning agents and off-gassing. It works like the CO₂ sensor once you set a threshold in the sensor's unit.`,"sensors.ventilation_info":`A fan, switch or input_boolean that ventilates the room, e.g. an extractor fan or the boost of a ventilation system with heat recovery. Recirculating air (an AC's fan mode) does not lower the CO₂.`,"detail.sensors.ancillary":`Ancillary heat sources`,"sensors.ancillary_info":`Devices that heat the room without being the heating system: an oven venting into the kitchen, a water heater losing standby heat in the utility, a dryer. ThermalAccountant reads each source's power sensor, on/off state or energy counter as a duty fraction, learns how much a full load warms the room, and plans around it while one runs. It accounts for the heat it measures now; it does not forecast when you will cook.`,"sensors.ancillary_note":`Declare the room's big heat-leaking appliances here so the model and the pre-heating stop chasing heat that is already on its way. A power meter or a smart plug gives the best fit.`,"sensors.ancillary_kind":`Reading`,"sensors.ancillary_kind_auto":`Auto-detect`,"sensors.ancillary_kind_power":`Power sensor (W)`,"sensors.ancillary_kind_binary":`On/off state`,"sensors.ancillary_kind_energy":`Energy counter (kWh)`,"sensors.ancillary_nominal":`Nominal load`,"sensors.ancillary_running":`Running`,"sensors.ancillary_idle":`Idle`,"sensors.ventilation_note":`ThermalAccountant switches it on when the air turns bad and off again once it is good, after at least 15 minutes. It only switches off what it switched on itself. With climate control off it switches nothing on, and one it runs goes off.`,"sensors.no_ventilation":`None. Without one, ThermalAccountant only shows the air quality.`,"sensors.air_threshold":`Threshold`,"sensors.co2_threshold_info":`From this value on the air counts as stale, good again below 80 % of it (below 800 ppm at 1000). The German Environment Agency rates below 1000 ppm as harmless and asks for more fresh air from 1000 ppm on.`,"sensors.voc_threshold_info":`In the sensor's unit. VOC sensors report an index, ppb or µg/m³, so there is no default. For a µg/m³ sensor the German Environment Agency rates TVOC above 1000 µg/m³ as conspicuous; index sensors (100 = the room's daily average) often use 250. Good again below 80 % of the threshold. Empty the field to only show the value.`,"sensors.voc_not_judged":`No threshold: the value is only shown.`,"sensors.air_bad":`air quality poor`,"sensors.ventilation_running":`running for the air quality`,"card.hint.air_co2":`CO₂ {value} ppm, air the room`,"card.hint.air_co2_venting":`CO₂ {value} ppm, ventilation on`,"card.hint.air_bad":`Poor air quality, air the room`,"card.hint.air_venting":`Poor air quality, ventilation on`,"analytics.co2":`CO₂`,"panel.tab.schedules":`Schedules`,"schedules.back":`Back to schedules`,"schedules.rooms_title":`Room schedules`,"schedules.covers_title":`Cover schedules`,"schedules.empty":`No schedules yet.`,"schedules.unused":`Not used by any room`,"schedules.note":`Schedules are Home Assistant schedule helpers and not tied to a room: every room can use any of them, for its temperature (room › Schedule & temperatures) or its covers (room › Covers & blinds).`,"schedules.on":`On`,"schedules.off":`Off`,"schedules.on_until":`On until {time}`,"schedules.off_until":`Off until {time}`,"schedule_editor.cover_closed":`Closed`,"schedule_editor.cover_open":`Open`,"schedule_editor.cover_block":`Block`,"schedule_editor.cover_block_legend":`Force position: the covers move to the block's position (0 % = closed). Allow solar protection: ThermalAccountant may shade during the block.`,"schedule_editor.cover_no_block":`No block`,"schedule_editor.cover_no_block_legend":`ThermalAccountant runs the covers itself; with “Allow solar protection” it does not shade.`,"schedule_editor.mixed_notice":`{climate} uses this schedule for the temperature, {cover} for the covers. Every block therefore also gets a position; without one it counts as closed.`,"schedule_editor.delete_effect_cover_none":`In {rooms} the covers then run without a schedule.`,"schedule_editor.delete_selector_last_cover":`If the switch in {rooms} points to this schedule, the covers there run without a schedule afterwards.`,"schedule_editor.cover_position":`Position`,"schedule_editor.cover_position_hint":`0 % = closed, 100 % = open. Applies where a room uses the schedule with “Force position”.`,"schedule_editor.cover_position_gate":`The rooms use this schedule only to allow solar protection: the position does not count there.`,"schedule_editor.tpl_night":`Closed at night`,"schedule_editor.tpl_night_sub":`Every day 22:00–7:00 closed`,"schedules.kind_label":`Schedule for`,"schedules.kind_climate":`Room temperature`,"schedules.kind_cover":`Covers`,"covers.schedule_default_name":`{room} covers`,"schedules.also_in":`Also in {rooms}`,"schedules.covers_in":`Covers: {rooms}`,"schedules.temperature_in":`Temperature: {rooms}`,"panel.credit":`ThermalAccountant is a maintained fork of RoomMind by SnazzyBean, continued separately since v2.0 with multi-source energy and cost optimization.`,"panel.tab.map":`House map`,"error.revision_conflict":`The map was changed elsewhere since you loaded it. Reload it before saving - your unsaved edits stay on screen until then.`,"error.invalid_map":`The map could not be saved because an entry is invalid. Check the drawing and try again.`,"map.loading":`Loading the house map…`,"map.load_error":`The house map could not be loaded: {error}`,"map.save":`Save map`,"map.saved":`Map saved`,"map.unsaved":`Unsaved changes`,"map.reload":`Reload saved map`,"map.tool.select":`Select and pan`,"map.tool.paint":`Paint area`,"map.tool.erase":`Erase cells`,"map.tool.edge":`Draw connection`,"map.tool.edge_erase":`Erase connection`,"map.tool.place":`Place device`,"map.tool.link":`Vertical link`,"map.hint.select":`Drag to pan. Click an area, connection, placement or link anchor to edit it.`,"map.hint.paint":`Drag over free cells to paint them into the chosen area. Double-click inside a closed frame to fill it.`,"map.hint.erase":`Drag over cells to erase them. Placements and connections that lose their cell go with them.`,"map.hint.edge":`Click borders to add corners. Double-click the last border or press Enter to finish. Esc cancels. A run follows one room pair. Wall runs belong on exterior borders.`,"map.fill.no_target":`Choose or create an area before filling.`,"map.fill.occupied":`Double-click a free cell inside the frame to fill it.`,"map.fill.open":`Cannot fill: the frame is open or would fill the whole map.`,"map.hint.edge_erase":`Drag along a drawn connection to remove it.`,"map.hint.place":`Click a cell inside an area to place the pending device or object there.`,"map.hint.link":`Click a cell, switch floor, then click a cell there. The two cells become the link anchors.`,"map.zoom_in":`Zoom in`,"map.zoom_out":`Zoom out`,"map.fit":`Fit floor`,"map.overlay":`Temperatures and flow`,"map.plan_theme":`Dark plan mode`,"map.mode.label":`Units`,"map.mode.metric":`Metric (0.5 m)`,"map.mode.imperial":`Imperial (1 ft)`,"map.mode.preview_title":`Change units?`,"map.mode.preview_body":`Cells keep their grid positions, so every measured size changes with the tile. In metric mode each ceiling height rounds up to the next 0.5 m.`,"map.mode.height_change":`{name}: {old} m to {new} m`,"map.mode.more_changes":`… and {count} more`,"map.mode.confirm":`Switch units`,"map.mode.switched":`Units switched`,"map.floors":`Floors`,"map.floor.add":`Add floor`,"map.floor.name":`Floor name`,"map.floor.level":`Level`,"map.floor.ha_floor":`Home Assistant floor`,"map.floor.none":`None`,"map.floor.delete":`Delete floor`,"map.floor.delete_message":`Delete this floor with its areas, connections and placements from the map? The Home Assistant areas themselves stay. Vertical links touching the floor go too.`,"map.floor.new_name":`Floor {n}`,"map.floor.orphan":`Home Assistant floor is gone`,"map.areas":`Areas on this floor`,"map.area.none_on_floor":`No areas drawn on this floor yet.`,"map.area.new_name_placeholder":`New area name`,"map.area.create":`Create area`,"map.area.add_existing":`Add existing area`,"map.area.paint_target":`Painting into`,"map.area.name":`Area name`,"map.area.color":`Color`,"map.area.height":`Ceiling height`,"map.area.delete":`Delete area`,"map.area.delete_message":`Remove this area from the map? The Home Assistant area and its room stay. Its placements and touching links go too.`,"map.area.open_room":`Open room`,"map.area.orphan":`No longer in Home Assistant`,"map.area.cells":`{count} cells`,"map.error.empty_area":`An area has no cells yet. Paint it or delete it before saving.`,"map.edge.kind_window":`Window`,"map.edge.kind_wall":`Wall`,"map.connections":`Connections`,"map.connection.none":`No connections drawn on this floor yet.`,"map.edge.preset":`Type`,"map.edge.panels":`Panels`,"map.edge.finish":`Finish connection`,"map.edge.cancel":`Cancel connection`,"map.edge.same_pair":`A connection must follow one room pair.`,"map.edge.path_error":`Those borders cannot form one continuous connection.`,"map.edge.r_value":`R rating`,"map.edge.no_temp":`no temp`,"map.edge.no_temp_long":`Live rate unavailable: needs temperature on both sides.`,"map.edge.external_share":`{share}% of external loss`,"map.edge.external_live":`{value} ({rate} °C/h)`,"map.north_rose":`Rotate north`,"map.edge.label":`Label`,"map.edge.sensor":`Door sensor`,"map.edge.boundary_id":`Boundary ID (optional)`,"map.edge.boundary_hint":`The room boundary ID this edge mirrors on the room page. Leave empty and the map feeds the zone graph from the measured opening alone.`,"map.edge.width":`Width`,"map.edge.height":`Height`,"map.edge.sill":`Sill height`,"map.edge.flow_area":`Flow area {value} m²`,"map.edge.conductance":`About {value} W/K`,"map.edge.delete":`Delete connection`,"map.edge.interior":`Between {a} and {b}`,"map.edge.exterior":`Outer wall of {a}`,"map.link.title":`Vertical links`,"map.link.none":`No vertical links yet.`,"map.link.first_anchor":`First anchor: {floor} / {area}. Switch floor and click its other cell.`,"map.link.same_floor_error":`A vertical link connects two different floors. Switch floor first.`,"map.link.cell_error":`Click a cell inside a drawn area.`,"map.link.depth":`Depth`,"map.link.default_state":`Assumed state without sensor`,"map.link.plan_area":`Plan area {value} m²`,"map.link.delete":`Delete link`,"map.link.delete_message":`Delete this vertical link from the map?`,"map.placement.entity":`Entity`,"map.placement.object":`Map-only object`,"map.placement.label":`Object label`,"map.placement.icon":`Icon (mdi:…)`,"map.placement.color":`Color`,"map.placement.delete":`Delete placement`,"map.placement.pick_entity_hint":`Pick an entity first, then click its cell.`,"map.placement.label_required":`Give the object a label first.`,"map.placement.kind_entity":`Entity`,"map.placement.kind_object":`Object`,"map.selected.none":`Nothing selected. Click an area, a connection, a placement or a link on the plan.`,"map.selection":`Selection`,"map.stats.house_area":`House floor area`,"map.stats.house_volume":`House volume`,"map.stats.area_area":`Floor area`,"map.stats.area_volume":`Volume`,"map.stats.perimeter":`Perimeter`,"map.stats.exterior_perimeter":`Outer wall`,"map.stats.temp":`Now {value} °C`,"map.orphans.title":`Missing in Home Assistant`,"map.orphans.area":`Area {name} is gone - its cells stay until the area is back or you delete them.`,"map.orphans.floor":`Floor {name} points at a deleted Home Assistant floor.`,"map.orphans.placement":`Placement {id} points at a deleted entity.`,"map.orphans.sensor":`Sensor {id} no longer exists.`,"map.flow.legend":`Moving dashes show heat between areas, warm to cold. Labels are watts from the opening size and the current room temperatures, at the learned effective conductance once saved; a closed door carries only its leakage.`,"map.flow.exterior":`Short ticks on outer walls point the way heat crosses outside. Their strength is relative only - the learned wall loss per room is not drawn per wall.`,"map.flow.now":`Now about {value} from {from} to {to}`,"map.edge.live_rates":`Live room rate: {a} {aRate} °C/h · {b} {bRate} °C/h`,"heat_sources.title":`Heat sources`,"settings.intro.heat_sources":`Water tanks, gas appliances, refrigeration and shared settings synchronization.`,"heat_sources.sync":`Sync shared settings with EnergyAccountant`,"heat_sources.sync_hint":`Both copies stay editable. Concurrent edits of the same block wait for a choice.`,"heat_sources.pending":`Changes waiting for the other integration: {count}`,"heat_sources.keep_local":`Keep this copy`,"heat_sources.use_from":`Use copy from {origin}`,"heat_sources.devices":`Water, gas and refrigeration devices`,"heat_sources.type":`Device type`,"heat_sources.id":`Stable ID`,"heat_sources.name":`Name`,"heat_sources.area":`Room or zone ID`,"heat_sources.parameters":`Parameters (JSON)`,"heat_sources.entities":`Entity bindings (JSON)`,"heat_sources.remove":`Remove device`,"heat_sources.add":`Add device`,"heat_sources.gas_sources":`Gas sources and prices (JSON)`,"heat_sources.save":`Save heat sources`,"heat_sources.saved":`Saved`,"heat_sources.invalid_json":`The JSON object is invalid`,"common.loading":`Loading`}};function _t(){return document.querySelector(`home-assistant`)?.hass?.language??navigator.language??`en`}function A(e,t,n){let r=(gt[t]??gt[t.split(`-`)[0]]??gt.en)[e]??gt.en[e]??e;if(n)for(let[e,t]of Object.entries(n))r=r.replaceAll(`{${e}}`,String(t));return r}var j=`en-GB`,vt=3250368e4,yt=1e3,bt=5e3,xt=.5,St=0;function Ct(e){typeof e==`number`&&Number.isFinite(e)&&(St=e*1e3-Date.now())}function wt(){return Date.now()+St}function M(e,t=0,n=t){return new Intl.NumberFormat(j,{minimumFractionDigits:t,maximumFractionDigits:n}).format(e)}function N(e){return new Intl.NumberFormat(j,{style:`percent`,maximumFractionDigits:0}).format(e/100)}var Tt=`\xA0`;function Et(e,t=0){return new Intl.NumberFormat(j,{maximumFractionDigits:t}).format(e)}function Dt(e){return e.replace(/ /g,Tt)}function Ot(e,t){let n=Math.max(0,Math.round(e)),r=Math.floor(n/60),i=n%60;return Dt(r===0?A(`duration.minutes`,t,{n:Et(i)}):i===0?A(`duration.hours`,t,{n:Et(r)}):A(`duration.hours_minutes`,t,{h:Et(r),m:Et(i)}))}function kt(e,t){return e>0&&e<1?Ot(e*60,t):Dt(A(`duration.hours`,t,{n:Et(e,1)}))}function At(e,t,n=wt()/1e3){let r=e-n;return r>0?Ot(Math.ceil(r/60),t):``}function jt(e,t=wt()/1e3){let n=Math.max(1,Math.floor((t-e)/60)),r=new Intl.RelativeTimeFormat(j,{numeric:`always`});if(n<60)return r.format(-n,`minute`);let i=Math.floor(n/60);return i<48?r.format(-i,`hour`):r.format(-Math.floor(i/24),`day`)}function Mt(e,t){if(e.area_id)return e.area_id;if(e.device_id&&t){let n=t[e.device_id];if(n?.area_id)return n.area_id}return null}function Nt(e,t,n){return t?Object.values(t).filter(t=>Mt(t,n)===e):[]}function Pt(e){return e==null?1:Math.max(1,Math.ceil((e*1e3-wt())/6e4))}function Ft(e){return(e?.devices?.length??0)>0||(e?.thermostats?.length??0)>0||(e?.acs?.length??0)>0}function It(e,t){let n=e?.live,r=!!n&&(n.current_temp!==null||n.current_humidity!==null);return e?.is_outdoor?r?`outdoor`:t>0?`unconfigured`:`empty`:e&&Ft(e)?n?`controlled`:`waiting`:r?`sensor`:t>0?`unconfigured`:`empty`}function Lt(e,t){return t&&e?.climate_control_enabled!==!1}function Rt(e,t){return t!==`rhc`||!e?.temperature_sensor||!e.live?null:e.live.rhc_active?`active`:`learning`}function zt(e,t){let n=e.live;if(!Lt(e,t))return{key:`card.state.off`,icon:`mdi:power-off`,tone:`off`,power:null};if(n?.window_open)return{key:`card.state.paused`,icon:`mdi:pause-circle-outline`,tone:`paused`,power:null};let r=n?.heating_power??0,i=r>0&&r<100?Math.round(r):null;if(n?.mode===`heating`)return{key:`card.state.heating`,icon:`mdi:fire`,tone:`heat`,power:i};if(n?.mode===`cooling`)return{key:`card.state.cooling`,icon:`mdi:snowflake`,tone:`cool`,power:i};let a=n?.parked_mode??n?.tou_hold;return a===`fan_only`?{key:`mode.fan_only`,icon:`mdi:fan`,tone:`idle`,power:null}:a===`dry`?{key:`mode.dry`,icon:`mdi:water-percent`,tone:`idle`,power:null}:a===`device_auto`?{key:`mode.device_auto`,icon:`mdi:auto-mode`,tone:`idle`,power:null}:a===`off`?{key:`mode.off`,icon:`mdi:power`,tone:`off`,power:null}:{key:`mode.idle`,icon:`mdi:circle-small`,tone:`idle`,power:null}}var Bt={boost:`override.comfort`,eco:`override.eco`,custom:`override.custom`};function Vt(e,t=Date.now()){let n=new Date(e*1e3),r=new Date(t).toDateString()===n.toDateString();return new Intl.DateTimeFormat(j,{...r?{}:{weekday:`short`},hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).format(n)}function Ht(e,t,n){let r=e?.live;if(!e||!r)return[];let i=[];if(r.mold_risk_level===`warning`||r.mold_risk_level===`critical`){let e=r.mold_risk_level===`critical`;i.push({id:`mold_risk`,icon:`mdi:water-alert`,severity:e?`error`:`warn`,key:e?`card.mold_critical`:`card.mold_warning`})}let a=Wt(r);if(a&&i.push(a),t!==`controlled`)return i;if(r.window_open&&i.push({id:`window_open`,icon:`mdi:window-open-variant`,severity:`info`,key:`hero.window_open`}),r.manual_hold&&i.push({id:`manual_hold`,icon:`mdi:hand-back-right`,severity:`info`,key:`card.hint.manual_hold`}),Lt(e,n.climateControlActive)||i.push({id:`not_controlled`,icon:`mdi:power-off`,severity:`info`,key:`card.hint.not_controlled`}),r.override_active&&r.override_type){let e=A(Bt[r.override_type],n.language),t=r.override_type===`eco`?`mdi:leaf`:r.override_type===`boost`?`mdi:sofa`:`mdi:thermometer`;r.override_suppressed?i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_paused`,params:{type:e}}):r.override_until==null?i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_permanent`,params:{type:e}}):i.push({id:`override`,icon:t,severity:`info`,key:`card.hint.override_until`,params:{type:e,time:Vt(r.override_until,n.now)}})}r.compressor_protection_until!=null&&i.push({id:`compressor`,icon:`mdi:timer-sand`,severity:`info`,key:r.compressor_protection_reason===`min_run`?`card.compressor_min_run`:`card.compressor_min_off`,params:{time:Ot(Pt(r.compressor_protection_until),n.language)}}),r.presence_away?i.push({id:`presence_away`,icon:`mdi:home-off-outline`,severity:`info`,key:`card.presence_away`}):r.occupancy_vacant&&!r.override_active&&i.push({id:`room_vacant`,icon:`mdi:account-off-outline`,severity:`info`,key:`card.hint.vacant`}),r.mold_prevention_active&&i.push({id:`mold_prevention`,icon:`mdi:shield-check`,severity:`info`,key:`card.mold_prevention`,params:{delta:`${M(n.displayDelta(r.mold_prevention_delta))} ${n.unit}`}});let o=Gt(e);o&&i.push({id:`price_shift`,icon:`mdi:cash-clock`,severity:`info`,key:o.charging?`card.hint.price_cheap`:`card.hint.price_expensive`,params:{delta:`${new Intl.NumberFormat(j,{signDisplay:`always`,maximumFractionDigits:1}).format(n.displayDelta(o.delta))} ${n.unit}`}});let s=Ut(r,n.language);if(s&&i.push(s),r.preheat&&r.mode===r.preheat.mode){let e=r.preheat.mode===`cooling`;i.push({id:`preheat`,icon:`mdi:clock-start`,severity:`info`,key:e?`card.hint.precool`:`card.hint.preheat`,params:{temp:`${n.formatTemp(r.preheat.target)}\u00a0${n.unit}`,time:Vt(r.preheat.at,n.now)}})}return r.learning_paused_reason?i.push({id:`learning_paused`,icon:`mdi:school-outline`,severity:`warn`,key:`hero.rhc_learning_paused`}):Rt(e,n.controlMode)===`learning`&&i.push({id:`rhc_learning`,icon:`mdi:school-outline`,severity:`info`,key:`card.rhc_learning`}),i}function Ut(e,t){if(!e.setback?.devices.length||e.mode!==`idle`)return null;let n=e.setback.until;return{id:`setback`,icon:`mdi:thermometer-chevron-down`,severity:`info`,...n!=null&&n*1e3>wt()?{key:`card.hint.setback_until`,params:{time:Ot(Pt(n),t)}}:{key:`card.hint.setback`}}}function Wt(e){if(!e.air_quality_bad)return null;let t=!!e.ventilation_active;return e.air_quality_reason===`co2`&&e.co2!=null?{id:`air_quality`,icon:`mdi:molecule-co2`,severity:`warn`,key:t?`card.hint.air_co2_venting`:`card.hint.air_co2`,params:{value:M(Math.round(e.co2))}}:{id:`air_quality`,icon:`mdi:air-filter`,severity:`warn`,key:t?`card.hint.air_venting`:`card.hint.air_bad`}}function Gt(e){let t=e?.live;if(!t)return null;let n=t.price_shift_heat??0,r=t.price_shift_cool??0,i=e?.climate_mode??`auto`,a=i===`cool_only`||i===`auto`&&t.mode===`cooling`?`cool`:`heat`;(a===`heat`?n:r)===0&&i===`auto`&&(a=a===`heat`?`cool`:`heat`);let o=a===`heat`?n:r;return o?{side:a,delta:o,charging:a===`heat`?o>0:o<0}:null}function Kt(e,t){return A(e.key,t,e.params)}function qt(e,t){let n=Jt(e),r=n?t?.[n]?.attributes?.next_event:void 0;if(typeof r!=`string`)return null;let i=Date.parse(r);return Number.isFinite(i)?i/1e3:null}function Jt(e){let t=(e?.schedules??[]).filter(e=>!!e.entity_id);return t.length?(t[e?.live?.active_schedule_index??-1]??t[0]).entity_id:null}function Yt(e,t,n){let r=n.language,i=e.live,a=n.now??wt(),o=!!i?.override_suppressed&&!!i?.override_active;if(t.active&&t.type&&!o){let e=t.until,n;if(e==null)n=A(`detail.reason.permanent`,r);else{let t=At(e,r,a/1e3);n=t?A(`detail.reason.until_left`,r,{time:Vt(e,a),left:t}):A(`detail.reason.until`,r,{time:Vt(e,a)})}return{icon:Xt[t.type],label:A(Bt[t.type],r),detail:n}}if(n.vacationActive){let e=n.vacationUntil;return{icon:`mdi:airplane`,label:A(`panel.stat.vacation`,r),detail:e&&e<3250368e4?A(`detail.reason.until`,r,{time:new Intl.DateTimeFormat(j,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`}).format(new Date(e*1e3))}):A(`detail.reason.permanent`,r)}}let s=!!i&&i.heat_target===null&&i.cool_target===null,c=i?.tou_hold;if(c)return{icon:`mdi:cash-clock`,label:A(`hero.price_mode_hold`,r,{mode:A(`mode.${c}`,r)}),detail:A(`hero.price_mode_hold_detail`,r)};if(i?.presence_away)return{icon:`mdi:home-off-outline`,label:A(`card.presence_away`,r),detail:o?A(`card.hint.override_paused`,r,{type:A(Bt[i.override_type??`custom`],r)}):A(s?`detail.reason.nobody_home_off`:`detail.reason.nobody_home`,r)};let l=Jt(e);if(!l)return{icon:`mdi:home-thermometer-outline`,label:A(`detail.reason.no_schedule`,r),detail:A(`override.comfort`,r)};let u=n.states?.[l],d=u?.attributes?.friendly_name||l,f=u?.state===`on`,p=!!i?.occupancy_vacant,m=A(s?`detail.off`:f&&!p?`override.comfort`:`override.eco`,r),h=qt(e,n.states),g=h?A(`detail.reason.phase_until`,r,{phase:m,time:Vt(h,a)}):m;return p&&f&&(g=`${A(`card.hint.vacant`,r)} · ${g}`),{icon:`mdi:calendar-clock`,label:d,detail:g}}var Xt={boost:`mdi:sofa`,eco:`mdi:leaf`,custom:`mdi:thermometer`};function Zt(e){return e.config?.unit_system?.temperature===`°F`}function P(e){return Zt(e)?`°F`:`°C`}function Qt(e){return e?.current_temp_smoothed??e?.current_temp??null}function F(e,t){return Zt(t)?e*9/5+32:e}function $t(e,t){return Zt(t)?(e-32)*5/9:e}function I(e,t){return Zt(t)?e*9/5:e}function en(e,t){return Zt(t)?e*5/9:e}function tn(e,t,n=1){return F(e,t).toFixed(n)}function nn(e){return Zt(e)?`1`:`0.5`}function rn(e,t,n){return{min:String(Math.round(F(e,n))),max:String(Math.round(F(t,n)))}}function an(e,t){let n=Number(e);if(!Number.isFinite(n))return!1;let r=$t(n,t);return r>=5&&r<=35}function on(e,t,n=1,r=n){return M(F(e,t),n,r)}var sn=e=>(Math.round(e*10)/10).toString();function cn(e,t){let n=t.windowS??21600,r=t.maxGapS??900,i=t.minSpanK??2,a=t.padK??.4,{width:o,height:s}=t;if(!e?.length)return null;let c=[...e].filter(e=>Number.isFinite(e[0])).sort((e,t)=>e[0]-t[0]);if(!c.length)return null;let l=c[c.length-1][0]-n,u=c.filter(e=>e[0]>=l),d=u.filter(e=>e[1]!=null&&Number.isFinite(e[1]));if(!d.length)return null;let f=[];for(let e of u)e[1]!=null&&Number.isFinite(e[1])&&f.push(e[1]),e[2]!=null&&Number.isFinite(e[2])&&f.push(e[2]);let p=Math.min(...f)-a,m=Math.max(...f)+a;if(m-p<i){let e=(m+p)/2;p=e-i/2,m=e+i/2}let h=e=>(e-l)/n*o,g=e=>s-(e-p)/(m-p)*s,_=[];for(let e of d){let t=_[_.length-1];t&&e[0]-t[t.length-1][0]<=r?t.push(e):_.push([e])}let ee=``,v=``;for(let e of _){let t=e.map(e=>`${sn(h(e[0]))},${sn(g(e[1]))}`);if(e.length===1){let t=h(e[0][0]),n=sn(g(e[0][1]));ee+=`M${sn(Math.max(0,t-2))},${n}L${sn(t)},${n}`}else ee+=`M${t.join(`L`)}`,v+=`M${t[0].split(`,`)[0]},${s}L${t.join(`L`)}L${t[t.length-1].split(`,`)[0]},${s}Z`}let te=``,y=null;for(let e of u){let t=e[2],n=y!==null&&e[0]-y[0]<=r;n&&(te+=`H${sn(h(e[0]))}`),t==null||!Number.isFinite(t)?y=null:(te+=n?`V${sn(g(t))}`:`M${sn(h(e[0]))},${sn(g(t))}`,y=e)}let ne=d[d.length-1];return{area:v,line:ee,target:te,last:{x:h(ne[0]),y:g(ne[1])}}}var ln=[.5,1,1.5,2,3,4,6,8,12,24];function un(e){return e===0?`perm`:e==null||e<0?`auto`:e/60}function dn(e){return e===`auto`?null:e===`perm`?0:Math.round(e*60)}var fn={active:!1,type:null,heat:null,cool:null,until:null};function pn(e){return!e?.override_active||!e.override_type?fn:{active:!0,type:e.override_type,heat:e.override_heat,cool:e.override_cool,until:e.override_until}}function mn(e,t,n,r){let i,a;return e===`boost`?(i=n.comfortHeat,a=n.comfortCool):e===`eco`?(i=n.ecoHeat,a=n.ecoCool):(i=r.heat,a=r.cool),t===`heat_only`&&(a=null),t===`cool_only`&&(i=null),{heat:i,cool:a}}function hn(e,t){return e!=null&&t!=null&&t<e}function gn(e,t,n,r,i,a=!1){let o={type:`thermalaccountant/override/set`,area_id:e,override_type:t,duration:n};return a&&(o.until_schedule_change=!0),t===`custom`&&(r!==`cool_only`&&(o.heat=i.heat),r!==`heat_only`&&(o.cool=i.cool)),o}function _n(e){return e?.override_active?e.override_type===`boost`?`comfort`:e.override_type===`eco`?`eco`:null:`schedule`}function vn(e,t){let n=(e?.schedules??[]).some(e=>!!e.entity_id);return[{value:`schedule`,label:A(n?`card.quick.schedule`:`card.quick.normal`,t),icon:n?`mdi:calendar-clock`:`mdi:home-thermometer-outline`},{value:`comfort`,label:A(`override.comfort`,t),icon:`mdi:sofa`},{value:`eco`,label:A(`override.eco`,t),icon:`mdi:leaf`}]}function yn(e,t){return t===`schedule`?{type:`thermalaccountant/override/clear`,area_id:e.area_id}:bn(e.area_id,t===`comfort`?`boost`:`eco`,e.device_override_hold_minutes,e.climate_mode??`auto`,{heat:0,cool:0})}function bn(e,t,n,r,i){return n!=null&&n>=0?gn(e,t,n/60,r,i):gn(e,t,4,r,i,!0)}function xn(e){return!e.is_outdoor}function Sn(e){return Object.entries(e).filter(([,e])=>xn(e)).map(([e])=>e)}function Cn(e,t,n=`rhc`){if(!xn(e))return`outdoor`;if(t)return`paused`;let r=e.live;return r?.learning_paused_reason?`waiting`:r?.n_observations?e.temperature_sensor?r.rhc_active?`ready`:n===`bangbang`?`simple`:`learning`:`managed`:`no_data`}function wn(e,t){if(e==null||t==null||t<e)return null;let n=120-(t-e);return n<=0?null:Math.max(1,Math.ceil(n*3/60))}var L=l`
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
`,Tn=l`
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
`,En=l`
  .rs-alert {
    margin: 0 0 var(--rs-space-4);
    padding: var(--rs-space-2) var(--rs-space-3);
    border-radius: var(--rs-radius-sm);
    background: color-mix(in srgb, var(--rs-err) 12%, transparent);
    color: var(--rs-err-text);
    font-size: var(--rs-font-md);
    line-height: 1.4;
  }
`;T();var Dn=l`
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
`,On=6,kn=8;function An(e,t,n,r=`center`){let i=e.top+e.height,a;a=n.height-i>=t.height+On+kn?i+On:e.top>=t.height+On+kn?e.top-t.height-On:Math.max(kn,(n.height-t.height)/2);let o=r===`end`?e.left+e.width-t.width:e.left+e.width/2-t.width/2;return o=Math.max(kn,Math.min(o,n.width-t.width-kn)),{top:Math.round(a),left:Math.round(o)}}var jn=typeof HTMLElement<`u`&&Object.prototype.hasOwnProperty.call(HTMLElement.prototype,`popover`);function Mn(e){if(jn){e.hasAttribute(`popover`)||e.setAttribute(`popover`,`manual`);try{e.matches(`:popover-open`)||e.showPopover()}catch{}}}function Nn(e){if(e&&jn)try{e.matches(`:popover-open`)&&e.hidePopover()}catch{}}function Pn(e,t,n=`center`){let r=An(e.getBoundingClientRect(),t.getBoundingClientRect(),{width:window.innerWidth,height:window.innerHeight},n);t.style.top=`${r.top}px`,t.style.left=`${r.left}px`,t.style.visibility=`visible`}function R(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var z=t((()=>{}));T(),z();var Fn=120,In=150,Ln=class extends w{constructor(...e){super(...e),this.text=``,this.mode=`toggle`,this.disabled=!1,this._open=!1,this._pinned=!1,this._listening=!1,this._onEnter=e=>{e.pointerType!==`mouse`||this.disabled||(clearTimeout(this._closeTimer),this._open||(clearTimeout(this._openTimer),this._openTimer=setTimeout(()=>this._show(),Fn)))},this._onLeave=e=>{e.pointerType===`mouse`&&(clearTimeout(this._openTimer),this._pinned||(clearTimeout(this._closeTimer),this._closeTimer=setTimeout(()=>this.hide(),In)))},this._onFocusIn=e=>{this.disabled||e.composedPath()[0]?.matches?.(`:focus-visible`)&&this._show()},this._onFocusOut=e=>{let t=e.relatedTarget;t&&(this.contains(t)||this.renderRoot.contains(t))||this.hide()},this._onClick=e=>{this.disabled||(this.mode===`label`?this.hide():(e.stopPropagation(),clearTimeout(this._openTimer),this._open&&this._pinned?this.hide():(this._pinned=!0,this._show())))},this._onDocPointer=e=>{e.composedPath().includes(this)||this.hide()},this._onKey=e=>{e.key===`Escape`&&(e.stopPropagation(),this.hide())},this._onViewportChange=()=>this.hide()}static{this.styles=[Dn,l`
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
    `]}connectedCallback(){super.connectedCallback(),this.addEventListener(`pointerenter`,this._onEnter),this.addEventListener(`pointerleave`,this._onLeave),this.addEventListener(`focusin`,this._onFocusIn),this.addEventListener(`focusout`,this._onFocusOut),this.addEventListener(`click`,this._onClick)}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener(`pointerenter`,this._onEnter),this.removeEventListener(`pointerleave`,this._onLeave),this.removeEventListener(`focusin`,this._onFocusIn),this.removeEventListener(`focusout`,this._onFocusOut),this.removeEventListener(`click`,this._onClick),this._clearTimers(),this._removeDocListeners(),this._open=!1,this._pinned=!1}get open(){return this._open}render(){return x`
      <span class="trigger"><slot></slot></span>
      ${this._open?x`<div
              class="floating tooltip-surface"
              role="tooltip"
              @click=${e=>e.stopPropagation()}
            >
              ${this.text?this.text:C}<slot name="content"></slot>
            </div>`:C}
    `}updated(e){if(e.has(`_open`)){let e=this.renderRoot.querySelector(`.floating`);this._open&&e&&(Mn(e),Pn(this,e)),this.dispatchEvent(new CustomEvent(`tooltip-toggle`,{detail:{open:this._open}}))}if(e.has(`text`)&&this._open){let e=this.renderRoot.querySelector(`.floating`);e&&Pn(this,e)}}_hasContent(){return!!this.text||!!this.querySelector(`:scope > [slot='content']`)}_show(){clearTimeout(this._closeTimer),this._hasContent()&&(this._open=!0,this._addDocListeners())}hide(){this._clearTimers(),Nn(this.renderRoot?.querySelector(`.floating`)),this._open=!1,this._pinned=!1,this._removeDocListeners()}_addDocListeners(){this._listening||(this._listening=!0,document.addEventListener(`pointerdown`,this._onDocPointer,!0),document.addEventListener(`keydown`,this._onKey,!0),document.addEventListener(`scroll`,this._onViewportChange,!0),window.addEventListener(`resize`,this._onViewportChange,!0))}_removeDocListeners(){this._listening&&(this._listening=!1,document.removeEventListener(`pointerdown`,this._onDocPointer,!0),document.removeEventListener(`keydown`,this._onKey,!0),document.removeEventListener(`scroll`,this._onViewportChange,!0),window.removeEventListener(`resize`,this._onViewportChange,!0))}_clearTimers(){clearTimeout(this._openTimer),clearTimeout(this._closeTimer)}};R([D({type:String})],Ln.prototype,`text`,void 0),R([D({type:String,reflect:!0})],Ln.prototype,`mode`,void 0),R([D({type:Boolean})],Ln.prototype,`disabled`,void 0),R([O()],Ln.prototype,`_open`,void 0),Ln=R([E(`rs-tooltip`)],Ln),T(),k(),z();var Rn=class extends w{constructor(...e){super(...e),this.icon=``,this.text=``,this.variant=`default`,this.iconOnly=!1,this.short=``,this.info=``}static{this.styles=[L,l`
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
    `]}render(){return this.iconOnly?x`<rs-tooltip .text=${this.text}>
        <button type="button" class="chip" aria-label=${this.text}>
          ${this.short?x`<span class="short">${this.short}</span>`:x`<ha-icon .icon=${this.icon}></ha-icon>`}
        </button>
      </rs-tooltip>`:this.info?x`<rs-tooltip .text=${this.info}>
        <button type="button" class="chip info" aria-label=${`${this.text}. ${this.info}`}>
          <ha-icon .icon=${this.icon}></ha-icon><span class="text">${this.text}</span
          ><ha-icon class="info-mark" icon="mdi:information-outline"></ha-icon>
        </button>
      </rs-tooltip>`:x`<span class="chip">
      <ha-icon .icon=${this.icon}></ha-icon><span class="text">${this.text}</span>
    </span>`}};R([D({type:String})],Rn.prototype,`icon`,void 0),R([D({type:String})],Rn.prototype,`text`,void 0),R([D({type:String,reflect:!0})],Rn.prototype,`variant`,void 0),R([D({type:Boolean,reflect:!0,attribute:`icon-only`})],Rn.prototype,`iconOnly`,void 0),R([D({type:String})],Rn.prototype,`short`,void 0),R([D({type:String})],Rn.prototype,`info`,void 0),Rn=R([E(`rs-hint-chip`)],Rn),qe();var zn=e=>e??C;T(),k(),z();var Bn=class extends w{constructor(...e){super(...e),this.icon=``,this.label=``,this.disabled=!1,this.pressed=void 0,this.haspopup=``,this.expanded=!1,this.size=`md`}static{this.styles=[L,l`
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
    `]}focus(e){this.renderRoot.querySelector(`button`)?.focus(e)}focusQuietly(){this.focus(),this.renderRoot.querySelector(`rs-tooltip`)?.hide()}render(){return x`
      <rs-tooltip mode="label" .text=${this.label} .disabled=${this.disabled}>
        <button
          type="button"
          aria-label=${this.label}
          aria-pressed=${zn(this.pressed===void 0?void 0:String(this.pressed))}
          aria-haspopup=${zn(this.haspopup||void 0)}
          aria-expanded=${zn(this.haspopup?String(this.expanded):void 0)}
          ?disabled=${this.disabled}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
      </rs-tooltip>
    `}};R([D({type:String})],Bn.prototype,`icon`,void 0),R([D({type:String})],Bn.prototype,`label`,void 0),R([D({type:Boolean,reflect:!0})],Bn.prototype,`disabled`,void 0),R([D({attribute:!1})],Bn.prototype,`pressed`,void 0),R([D({type:String})],Bn.prototype,`haspopup`,void 0),R([D({type:Boolean})],Bn.prototype,`expanded`,void 0),R([D({type:String,reflect:!0})],Bn.prototype,`size`,void 0),Bn=R([E(`rs-icon-button`)],Bn),T(),k(),z();var Vn=class extends w{constructor(...e){super(...e),this.text=``,this.icon=`mdi:information-outline`,this.disclosure=!1,this.expanded=!1,this.label=``,this._open=!1}static{this.styles=l`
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
  `}render(){return this.disclosure?x`<button
        type="button"
        class=${this.expanded?`open`:``}
        aria-label=${this.label||A(`common.info`,_t())}
        aria-expanded=${this.expanded?`true`:`false`}
        @click=${()=>this.dispatchEvent(new CustomEvent(`info-toggle`))}
      >
        <ha-icon .icon=${this.icon}></ha-icon>
      </button>`:x`
      <rs-tooltip
        .text=${this.text}
        @tooltip-toggle=${e=>{this._open=e.detail.open}}
      >
        <button
          type="button"
          class=${this._open?`open`:``}
          aria-label=${this.label||A(`common.info`,_t())}
          aria-expanded=${this._open?`true`:`false`}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
        <slot slot="content"></slot>
      </rs-tooltip>
    `}};R([D({type:String})],Vn.prototype,`text`,void 0),R([D({type:String})],Vn.prototype,`icon`,void 0),R([D({type:Boolean})],Vn.prototype,`disclosure`,void 0),R([D({type:Boolean})],Vn.prototype,`expanded`,void 0),R([D({type:String})],Vn.prototype,`label`,void 0),R([O()],Vn.prototype,`_open`,void 0),Vn=R([E(`rs-info-icon`)],Vn),T(),k(),z();var Hn=400,Un=72,Wn=class extends w{constructor(...e){super(...e),this.config=null,this.isOutdoor=!1,this.climateControlActive=!0,this.controlMode=`rhc`,this.overrideInfo=fn,this.outdoorTemp=null,this.vacationActive=!1,this.vacationUntil=null,this._editingName=!1,this._nameInput=``,this._tick=0,this._spark=null}static{this.styles=[L,l`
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
    `]}connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>this._tick++,3e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}get _lang(){return this.hass?.language??`en`}get _controlled(){return!!this.config?.live&&!this.isOutdoor&&this.climateControlActive}render(){if(!this.hass||!this.area)return C;let e=this.config?.live,t=this._controlled?zt(this.config,!0):null,n=t&&!e?.window_open&&(t.tone===`heat`||t.tone===`cool`)?t.tone:null,r=n===`heat`?`var(--rs-heat)`:n===`cool`?`var(--rs-cool)`:``;return x`<ha-card style=${r?`--c: ${r}`:`--c: var(--secondary-text-color)`}>
      <div class="top">
        <span class="chip ${n??``}" aria-hidden="true"
          ><ha-icon .icon=${this.area.icon||`mdi:texture-box`}></ha-icon
        ></span>
        <div class="who">
          ${this._editingName?this._renderNameEdit():this._renderName()}
          <div class="state">${this._renderState()}</div>
        </div>
      </div>
      ${e?x`${this._renderTemps(e,!!r)} ${this._renderChips(e)}
            ${this.config&&!this.isOutdoor?this._renderTarget(e):C}`:x`<div class="nodata">
              ${A(this.config?`hero.waiting`:`hero.not_configured`,this._lang)}
            </div>`}
      <slot name="control"></slot>
    </ha-card>`}_renderCurve(e){let t=this.config?.live?.recent_temps;t!==this._sparkFor&&(this._sparkFor=t,this._spark=cn(t,{width:Hn,height:Un,padK:1.4}));let n=this._spark;return n?x`<div class="band">
      <svg viewBox="0 0 ${Hn} ${Un}" preserveAspectRatio="none" aria-hidden="true">
        ${S`<defs>
          <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="var(--c)" stop-opacity=${e?.2:.12}></stop>
            <stop offset="1" stop-color="var(--c)" stop-opacity="0"></stop>
          </linearGradient>
        </defs>
        <path d=${n.area} fill="url(#fade)"></path>
        ${n.target?S`<path d=${n.target} fill="none" stroke="var(--secondary-text-color)"
                stroke-width="1" stroke-dasharray="3 3" opacity="0.45"
                vector-effect="non-scaling-stroke"></path>`:C}
        <path d=${n.line} fill="none" stroke="var(--c)" stroke-width="1.5" stroke-opacity="0.6"
          stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>`}
      </svg>
      <span class="curve-label" aria-hidden="true"
        >${A(`detail.hero.last_hours`,this._lang)}</span
      >
    </div>`:C}_renderName(){return x`<div class="name-row">
      <h2>${this.config?.display_name||this.area.name}</h2>
      <rs-icon-button
        size="sm"
        icon="mdi:pencil-outline"
        .label=${A(`detail.rename`,this._lang)}
        @click=${this._onEditName}
      ></rs-icon-button>
    </div>`}_renderNameEdit(){let e=this._lang;return x`<div class="name-edit">
        <input
          class="name-input"
          type="text"
          aria-label=${A(`detail.rename`,e)}
          autocomplete="off"
          .value=${this._nameInput}
          placeholder=${A(`room.alias.placeholder`,e)}
          @input=${e=>this._nameInput=e.target.value}
          @keydown=${this._onNameKeydown}
        />
        <rs-icon-button
          size="sm"
          icon="mdi:check"
          .label=${A(`detail.rename_done`,e)}
          @click=${this._onNameDone}
        ></rs-icon-button>
      </div>
      ${this.config?.display_name?x`<button type="button" class="name-clear" @click=${this._onNameClear}>
              ${A(`room.alias.clear`,e)}
            </button>`:C}`}_renderState(){let e=this._lang;if(this.isOutdoor)return x`<span
        >${A(`card.outdoor`,e)} · ${A(`card.measure_only`,e)}</span
      >`;if(!this.config)return x`<span>${A(`card.not_set_up`,e)}</span>`;let t=!this.config.temperature_sensor,n=A(t?`room.control_mode.managed`:`room.control_mode.full_control`,e),r=x`<span>${n}</span>
      <rs-info-icon
        .text=${A(t?`room.control_mode.managed_info`:`room.control_mode.full_control_info`,e)}
      ></rs-info-icon>`;if(!this.config.live)return r;if(!Lt(this.config,this.climateControlActive))return x`<span>${A(`card.state.off`,e)} ·</span>${r}`;let i=zt(this.config,!0),a=i.tone===`heat`||i.tone===`cool`?i.tone:``;return x`<span class=${a}
        >${A(i.key,e)}${i.power==null?``:` · ${N(i.power)}`}</span
      ><span>·</span>${r}`}_renderTemps(e,t){let n=this._lang,r=P(this.hass),i=[];if(e.current_humidity!=null&&i.push(x`<span
          ><ha-icon icon="mdi:water-percent" aria-hidden="true"></ha-icon>${A(`detail.hero.humidity`,n,{value:N(e.current_humidity)})}</span
        >`),this.outdoorTemp!=null&&!this.isOutdoor&&i.push(x`<span
          ><ha-icon icon="mdi:thermometer-lines" aria-hidden="true"></ha-icon>${A(`detail.hero.outdoor`,n,{value:`${on(this.outdoorTemp,this.hass)} ${r}`})}</span
        >`),!this.isOutdoor){if(e.device_setpoint!=null&&i.push(x`<span
            ><ha-icon
              icon=${e.mode===`cooling`?`mdi:snowflake`:`mdi:radiator`}
              aria-hidden="true"
            ></ha-icon
            >${A(`detail.hero.device_setpoint`,n,{value:`${on(e.device_setpoint,this.hass)} ${r}`})}</span
          >`),e.active_heat_sources&&e.active_heat_sources!==`none`&&i.push(x`<span
            ><ha-icon icon="mdi:swap-horizontal" aria-hidden="true"></ha-icon>${A(e.active_heat_sources===`primary`?`hero.heat_source_primary`:e.active_heat_sources===`secondary`?`hero.heat_source_secondary`:`hero.heat_source_both`,n)}</span
          >`),e.mold_surface_rh!=null){let t=e.mold_risk_level===`critical`?`error`:e.mold_risk_level===`warning`?`warn`:``;i.push(x`<span class=${t}
            ><ha-icon icon="mdi:water-alert" aria-hidden="true"></ha-icon>${A(`room.mold_surface_rh`,n,{value:N(e.mold_surface_rh)})}${e.mold_surface_temp==null?``:` · ${A(`room.mold_surface_temp`,n,{value:`${on(e.mold_surface_temp,this.hass)} ${r}`})}`}</span
          >`)}this._controlled&&Rt(this.config,this.controlMode)===`active`&&i.push(x`<span
            ><ha-icon icon="mdi:brain" aria-hidden="true"></ha-icon>${A(`card.rhc_active`,n)}</span
          >`);let t=e.temp_source;(t===`backup`||t===`cache`)&&i.push(x`<span class="warn"
            ><ha-icon icon="mdi:thermostat-alert" aria-hidden="true"></ha-icon>${A(t===`backup`?`detail.hero.source_backup`:`detail.hero.source_cache`,n)}</span
          >`)}return x`
      ${e.current_temp==null?x`<div class="now none">--</div>`:x`<div class="now">
              ${on(Qt(e)??e.current_temp,this.hass)}<small
                >${r}</small
              >
            </div>`}
      ${this._renderCurve(t)}
      ${i.length?x`<div class="facts">${i}</div>`:C}
    `}_chips(e){let t=this._lang;if(this.isOutdoor||!this.config)return[];let n=!!this.config,r=new Set([`override`,`presence_away`,`room_vacant`,`mold_prevention`,`price_shift`,`not_controlled`]),i=Ht(this.config,`controlled`,{climateControlActive:this.climateControlActive,controlMode:this.controlMode,language:t,displayDelta:e=>I(e,this.hass),formatTemp:e=>on(e,this.hass,0,1),unit:P(this.hass)}).filter(e=>!(n&&r.has(e.id))),a=wn(e.boost_applied_at,e.n_observations),o=i.filter(e=>a==null||e.id!==`rhc_learning`).map(n=>({icon:n.icon,text:Kt(n,t),variant:n.severity===`info`?`default`:n.severity,info:n.id===`compressor`?A(`hero.compressor_protection_info`,t):n.id===`setback`?A(`hero.setback_info`,t):n.id===`learning_paused`&&e.learning_paused_reason===`outdoor_unavailable`?A(`hero.rhc_learning_paused.outdoor_unavailable`,t):void 0}));return e.compressor_protection_active&&e.compressor_protection_until==null&&o.push({icon:`mdi:timer-sand`,text:A(e.compressor_protection_reason===`min_run`?`hero.compressor_protection_min_run`:`hero.compressor_protection_min_off`,t),variant:`default`,info:A(`hero.compressor_protection_info`,t)}),a!=null&&o.push({icon:`mdi:school-outline`,text:A(`learning.boost_active`,t,{time:Ot(a*60,t)}),variant:`default`,info:A(`learning.boost_info`,t)}),e.coil_dry_active&&o.push({icon:`mdi:air-filter`,text:A(e.coil_dry_phase===`drain`?`hero.coil_dry_drain`:`hero.coil_dry`,t,{time:Ot(Pt(e.coil_dry_until),t)}),variant:`default`,info:A(`hero.coil_dry_info`,t)}),o}_renderChips(e){let t=this._chips(e);return t.length?x`<div class="chips">
      ${t.map(e=>x`<rs-hint-chip
            .icon=${e.icon}
            .text=${e.text}
            .variant=${e.variant}
            .info=${e.info??``}
          ></rs-hint-chip>`)}
    </div>`:C}_renderTarget(e){let t=this._lang,n=this.overrideInfo,r=e.override_suppressed&&e.override_active,i=n.active&&!r,a=i?n.heat:e.heat_target,o=i?n.cool:e.cool_target,s=this.config?.climate_mode??`auto`,c=e=>on(e,this.hass,0,1),l=P(this.hass),u;if(s===`auto`&&a!=null&&o!=null&&a!==o)u=`${c(a)}–${c(o)} ${l}`;else{let n=i?a??o??e.target_temp:s===`cool_only`?e.target_temp??o:e.target_temp??a,r=e.heat_target===null&&e.cool_target===null,d=e.tou_hold??e.parked_mode??(ht.includes(s)?s:null);u=n==null?r?A(d?`mode.${d}`:`detail.off`,t):`--`:`${c(n)} ${l}`}let d=!this.climateControlActive,f=d?{icon:`mdi:power-off`,label:A(`hero.control_off`,t),detail:A(`card.not_controlled`,t)}:Yt(this.config,n,{language:t,states:this.hass.states,vacationActive:this.vacationActive,vacationUntil:this.vacationUntil}),p=[],m=d?null:Gt(this.config);if(m){let e=`${new Intl.NumberFormat(j,{signDisplay:`always`,maximumFractionDigits:1}).format(I(m.delta,this.hass))} ${l}`,n=m.charging?m.side===`cool`?`hero.price_precooling`:`hero.price_charging`:`hero.price_coasting`;p.push(A(n,t,{value:e}))}return e.mold_prevention_active&&!d&&p.push(A(`card.mold_prevention`,t,{delta:`${M(I(e.mold_prevention_delta,this.hass))} ${l}`})),x`<div class="target">
      <div>
        <div class="lbl">${A(`hero.target`,t)}</div>
        <div class="v ${d?`inactive`:``}">${u}</div>
      </div>
      <div class="why">
        <b
          ><ha-icon .icon=${f.icon} aria-hidden="true"></ha-icon
          ><span>${f.label}</span></b
        >
        ${f.detail} ${p.map(e=>x`<span class="adj">${e}</span>`)}
      </div>
    </div>`}_onEditName(){this._nameInput=this.config?.display_name||``,this._editingName=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(`.name-input`);e?.focus(),e?.select()})}_onNameKeydown(e){e.key===`Enter`?this._onNameDone():e.key===`Escape`&&(e.stopPropagation(),this._editingName=!1)}_fireName(e){this.dispatchEvent(new CustomEvent(`display-name-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_onNameDone(){this._fireName(this._nameInput.trim()),this._editingName=!1}_onNameClear(){this._fireName(``),this._editingName=!1,this._nameInput=``}};R([D({attribute:!1})],Wn.prototype,`hass`,void 0),R([D({attribute:!1})],Wn.prototype,`area`,void 0),R([D({attribute:!1})],Wn.prototype,`config`,void 0),R([D({type:Boolean})],Wn.prototype,`isOutdoor`,void 0),R([D({type:Boolean})],Wn.prototype,`climateControlActive`,void 0),R([D({type:String})],Wn.prototype,`controlMode`,void 0),R([D({attribute:!1})],Wn.prototype,`overrideInfo`,void 0),R([D({attribute:!1})],Wn.prototype,`outdoorTemp`,void 0),R([D({type:Boolean})],Wn.prototype,`vacationActive`,void 0),R([D({attribute:!1})],Wn.prototype,`vacationUntil`,void 0),R([O()],Wn.prototype,`_editingName`,void 0),R([O()],Wn.prototype,`_nameInput`,void 0),R([O()],Wn.prototype,`_tick`,void 0),Wn=R([E(`rs-room-hero`)],Wn);function Gn(e){return e.detail?.value??e.target.value??``}function B(e,t){e.dispatchEvent(new CustomEvent(`save-status`,{detail:{status:t},bubbles:!0,composed:!0}))}function Kn(e,t){e.dispatchEvent(new CustomEvent(`hass-more-info`,{bubbles:!0,composed:!0,detail:{entityId:t}}))}function qn(e,t){let n=e=>(e??[]).some(e=>e.entity_id===t),r=Object.values(e);return{climate:r.filter(e=>n(e.schedules)).map(e=>e.area_id),cover:r.filter(e=>n(e.cover_schedules)).map(e=>e.area_id)}}function Jn(e,t,n,r,i,a=``){let o=qn(e,t),s=n===`climate`?`cover`:`climate`,c=o[n].filter(e=>e!==a).map(r),l=o[s].map(r),u=[];return c.length&&u.push(a?A(`schedules.also_in`,i,{rooms:c.join(`, `)}):c.join(`, `)),l.length&&u.push(A(s===`cover`?`schedules.covers_in`:`schedules.temperature_in`,i,{rooms:l.join(`, `)})),u.join(` · `)}function Yn(e,t){return n=>e[n]?.display_name||t?.[n]?.name||n}T(),k(),z();var Xn=class extends w{constructor(...e){super(...e),this.label=``,this.info=``,this.hint=``}static{this.styles=[L,l`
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
    `]}render(){let e=this.info?x`<rs-info-icon .text=${this.info}></rs-info-icon>`:C,t=this.hint?x`<div class="hint">${this.hint}</div>`:C;return this.label?x`<div class="head"><span>${this.label}</span>${e}</div>
        <slot></slot>
        ${t}`:x`<div class="inline">
        <div class="control"><slot></slot></div>
        ${e}
      </div>
      ${t}`}};R([D({type:String})],Xn.prototype,`label`,void 0),R([D({type:String})],Xn.prototype,`info`,void 0),R([D({type:String})],Xn.prototype,`hint`,void 0),Xn=R([E(`rs-field`)],Xn),T(),k(),z();var Zn=class extends w{constructor(...e){super(...e),this.icon=``,this.heading=``,this.secondary=``,this.value=``,this.clickable=!1,this.href=``,this.chevron=!1,this.switch=!1,this.checked=!1,this.disabled=!1,this.iconLabel=``,this.variant=`default`,this.iconColor=``,this.plainIcon=!1,this.selected=!1,this.status=``,this.wrap=!1,this.singleLine=!1}static{this.styles=[L,l`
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
    `]}render(){let e=this._renderIcon(),t=x`
      <span class="txt">
        <div class="heading">${this.heading}</div>
        <div class="secondary">${this.secondary}<slot name="secondary"></slot></div>
      </span>
      ${this.value?x`<span class="value">${this.value}</span>`:C}
      ${this.status?x`<span class="dot ${this.status}" aria-hidden="true"></span>`:C}
      ${this.chevron?x`<ha-icon class="chev" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>`:C}
    `;if(this.switch)return x`<div class="row toggle">
        ${e}
        <div class="main" @click=${this._onToggleRowClick}>${t}</div>
        <slot name="end"></slot>
        <ha-switch
          .checked=${this.checked}
          .disabled=${this.disabled}
          aria-label=${this.heading}
          @change=${this._onSwitchChange}
        ></ha-switch>
      </div>`;let n;return n=this.href&&!this.disabled?x`<a class="main" href=${this.href} aria-current=${this.selected?`page`:C}
        >${t}</a
      >`:this.clickable?x`<button
        type="button"
        class="main"
        ?disabled=${this.disabled}
        aria-current=${this.selected?`page`:C}
        @click=${this._onRowClick}
      >
        ${t}
      </button>`:x`<div class="main">${t}</div>`,x`<div class="row">${e}${n}<slot name="end"></slot></div>`}_renderIcon(){if(!this.icon)return C;let e=`ic ${this.plainIcon?`plain`:``} ${this.iconColor?`tinted`:``}`,t=this.iconColor?`--row-icon: ${this.iconColor}`:``;return this.iconLabel?x`<rs-tooltip mode="label" .text=${this.iconLabel}>
        <button
          type="button"
          class=${e}
          style=${t}
          aria-label=${`${this.iconLabel}: ${this.heading}`}
          @click=${this._onIconClick}
        >
          <ha-icon .icon=${this.icon}></ha-icon>
        </button>
      </rs-tooltip>`:x`<span class=${e} style=${t} aria-hidden="true"
      ><ha-icon .icon=${this.icon}></ha-icon
    ></span>`}focus(e){let t=this.renderRoot?.querySelector(`a.main, button.main`);t?t.focus(e):super.focus(e)}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}_onRowClick(e){e.stopPropagation(),this.disabled||this._fire(`row-click`)}_onIconClick(e){e.stopPropagation(),this._fire(`icon-click`)}_onToggleRowClick(){this.disabled||this._fire(`toggle-changed`,!this.checked)}_onSwitchChange(e){e.stopPropagation();let t=e.target,n=t.checked;t.checked=this.checked,this._fire(`toggle-changed`,n)}};R([D({type:String})],Zn.prototype,`icon`,void 0),R([D({type:String})],Zn.prototype,`heading`,void 0),R([D({type:String})],Zn.prototype,`secondary`,void 0),R([D({type:String})],Zn.prototype,`value`,void 0),R([D({type:Boolean,reflect:!0})],Zn.prototype,`clickable`,void 0),R([D({type:String})],Zn.prototype,`href`,void 0),R([D({type:Boolean})],Zn.prototype,`chevron`,void 0),R([D({type:Boolean,reflect:!0})],Zn.prototype,`switch`,void 0),R([D({type:Boolean})],Zn.prototype,`checked`,void 0),R([D({type:Boolean,reflect:!0})],Zn.prototype,`disabled`,void 0),R([D({type:String,attribute:`icon-label`})],Zn.prototype,`iconLabel`,void 0),R([D({type:String,reflect:!0})],Zn.prototype,`variant`,void 0),R([D({type:String,attribute:`icon-color`})],Zn.prototype,`iconColor`,void 0),R([D({type:Boolean,attribute:`plain-icon`})],Zn.prototype,`plainIcon`,void 0),R([D({type:Boolean,reflect:!0})],Zn.prototype,`selected`,void 0),R([D({type:String})],Zn.prototype,`status`,void 0),R([D({type:Boolean,reflect:!0})],Zn.prototype,`wrap`,void 0),R([D({type:Boolean,reflect:!0,attribute:`single-line`})],Zn.prototype,`singleLine`,void 0),Zn=R([E(`rs-list-row`)],Zn),T(),k(),z();var Qn=class extends w{constructor(...e){super(...e),this.activeIndex=-1,this.selectorEntity=``,this.editing=!1,this.rooms={},this.roomId=``}_usage(e){return Jn(this.rooms,e,this._kind,Yn(this.rooms,this.hass?.areas),this.hass.language,this.roomId)}_optionLabel(e){let t=this._getFriendlyName(e),n=Jn(this.rooms,e,this._kind,Yn(this.rooms,this.hass?.areas),this.hass.language);return n?`${t} · ${n}`:t}static{this.sharedStyles=l`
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
  `}_getScheduleState(e,t){if(t===0)return`inactive`;if(e===this.activeIndex)return`active`;if(!this.selectorEntity)return e===0?`active`:`unreachable`;let n=this.hass?.states?.[this.selectorEntity];if(!n)return`inactive`;if(this.selectorEntity.startsWith(`input_boolean.`))return e<=1?`inactive`:`unreachable`;if(this.selectorEntity.startsWith(`input_number.`)){let r=Number(n.attributes?.min??1),i=Number(n.attributes?.max??t);return e+1>=r&&e+1<=i?`inactive`:`unreachable`}return`inactive`}_getAvailableEntities(e){return this.hass?.states?Object.keys(this.hass.states).filter(t=>t.startsWith(`schedule.`)&&!e.has(t)):[]}_getFriendlyName(e){return this.hass?.states?.[e]?.attributes?.friendly_name||e}_renderAddRow(e,t,n){return x`
      <div class="add-schedule-row">
        <ha-select
          .value=${``}
          .label=${e}
          .options=${t.map(e=>({value:e,label:this._optionLabel(e)}))}
          @selected=${e=>{let t=Gn(e);t&&(n(t),requestAnimationFrame(()=>{e.target.value=``}))}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
          naturalMenuWidth
        >
          ${t.map(e=>x` <ha-list-item value=${e}>${this._optionLabel(e)}</ha-list-item> `)}
        </ha-select>
      </div>
    `}_renderSelectorSection(e,t,n,r,i){if(e<2)return C;let a=this.selectorEntity?this.hass?.states?.[this.selectorEntity]:null;return x`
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
        ${this.selectorEntity&&a?x`
                <div class="selector-value">
                  ${A(this.selectorEntity.startsWith(`input_boolean.`)?`schedule.selector_value_boolean`:`schedule.selector_value_number`,this.hass.language,{value:this.selectorStateText()})}
                </div>
              `:C}
        ${e>1&&!this.selectorEntity?x`
                <div class="selector-warning">
                  <ha-icon icon="mdi:alert-outline"></ha-icon>
                  ${r}
                </div>
              `:C}
      </div>
    `}selectorStateText(){let e=this.selectorEntity?this.hass?.states?.[this.selectorEntity]:void 0;if(!e)return``;if(this.selectorEntity.startsWith(`input_boolean.`)){let t=this.hass.language;if(e.state===`on`)return A(`detail.on`,t);if(e.state===`off`)return A(`detail.off`,t)}return this.hass.formatEntityState?.(e)??e.state}_renderScheduleControls(e,t,n,r,i=``){let a=this.hass.language,o=t>=2;return x`
      <span class="schedule-controls">
        ${o&&e>0?x`<rs-icon-button
                size="sm"
                icon="mdi:arrow-up"
                .label=${A(`common.move_up_named`,a,{name:i})}
                @click=${()=>n(e,-1)}
              ></rs-icon-button>`:C}
        ${o&&e<t-1?x`<rs-icon-button
                size="sm"
                icon="mdi:arrow-down"
                .label=${A(`common.move_down_named`,a,{name:i})}
                @click=${()=>n(e,1)}
              ></rs-icon-button>`:C}
        <rs-icon-button
          size="sm"
          icon="mdi:close"
          .label=${A(`common.remove_named`,a,{name:i})}
          @click=${()=>r(e)}
        ></rs-icon-button>
      </span>
    `}_openEntityInfo(e){Kn(this,e)}};R([D({attribute:!1})],Qn.prototype,`hass`,void 0),R([D({type:Number})],Qn.prototype,`activeIndex`,void 0),R([D({type:String})],Qn.prototype,`selectorEntity`,void 0),R([D({type:Boolean})],Qn.prototype,`editing`,void 0),R([D({attribute:!1})],Qn.prototype,`rooms`,void 0),R([D({type:String})],Qn.prototype,`roomId`,void 0),T();var $n=l`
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
`;T(),k(),z();var er=class extends w{constructor(...e){super(...e),this.options=[],this.value=null,this.label=``,this.size=`md`,this.disabled=!1,this.wrap=!1,this.textWrap=!1,this.reselect=!1}static{this.styles=[L,l`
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
    `]}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(()=>this._fit()),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}updated(){this._fit()}_fit(){if(!this.options.some(e=>e.icon))return;this.removeAttribute(`compact`);let e=[...this.renderRoot.querySelectorAll(`button span`)].some(e=>e.scrollWidth>e.clientWidth+1);this.toggleAttribute(`compact`,e)}render(){let e=this.options.filter(e=>!e.disabled&&!this.disabled),t=this.options.some(e=>e.value===this.value)?this.value:e[0]?.value??null;return x`
      <div class="seg" role="radiogroup" aria-label=${this.label} @keydown=${this._onKey}>
        ${this.options.map(e=>{let n=e.value===this.value;return x`<button
            type="button"
            role="radio"
            data-value=${e.value}
            aria-checked=${n?`true`:`false`}
            tabindex=${e.value===t?`0`:`-1`}
            aria-disabled=${e.disabled?`true`:`false`}
            ?disabled=${this.disabled}
            @click=${()=>this._pick(e)}
          >
            ${e.icon?x`<ha-icon .icon=${e.icon}></ha-icon>`:C}
            <span>${e.label}</span>
          </button>`})}
      </div>
    `}_pick(e){this.disabled||e.disabled||e.value===this.value&&!this.reselect||this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:e.value},bubbles:!0,composed:!0}))}_onKey(e){if(![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let t=[...this.renderRoot.querySelectorAll(`button:not(:disabled):not([aria-disabled="true"])`)];if(!t.length)return;e.preventDefault();let n=t.indexOf(e.composedPath()[0]),r=getComputedStyle(this).direction===`rtl`,i;if(e.key===`Home`)i=0;else if(e.key===`End`)i=t.length-1;else{let a;a=e.key===`ArrowDown`||e.key!==`ArrowUp`&&e.key===`ArrowRight`!==r,i=n<0?a?0:t.length-1:(n+(a?1:-1)+t.length)%t.length}this.renderRoot.querySelectorAll(`button`).forEach(e=>e.tabIndex=e===t[i]?0:-1),t[i].focus()}};R([D({attribute:!1})],er.prototype,`options`,void 0),R([D({attribute:!1})],er.prototype,`value`,void 0),R([D({type:String})],er.prototype,`label`,void 0),R([D({type:String,reflect:!0})],er.prototype,`size`,void 0),R([D({type:Boolean,reflect:!0})],er.prototype,`disabled`,void 0),R([D({type:Boolean,reflect:!0})],er.prototype,`wrap`,void 0),R([D({type:Boolean,reflect:!0,attribute:`text-wrap`})],er.prototype,`textWrap`,void 0),R([D({type:Boolean})],er.prototype,`reselect`,void 0),er=R([E(`rs-segmented`)],er),T(),k(),z();var tr=[0,.5,1,1.5,2];function nr(e,t){return`±${new Intl.NumberFormat(j,{maximumFractionDigits:1}).format(I(e,t))} ${P(t)}`}var rr=class extends w{constructor(...e){super(...e),this.priceShift=0,this.climateMode=`auto`,this.priceLevel=null,this.shiftHeat=0,this.shiftCool=0,this.touEnabled=!1,this.touStore=!1,this.globalLimits=pt,this.roomLimits={}}static{this.styles=[L,l`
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
    `]}updated(e){super.updated(e),this.touEnabled&&this.priceShift>0&&this.dispatchEvent(new CustomEvent(`price-shift-changed`,{detail:{value:0},bubbles:!0,composed:!0}))}render(){let e=this.hass.language;return x`
      ${this.touEnabled?C:x`<p class="intro">${A(`schedule.price_shift_hint`,e)}</p>
              <div class="label" aria-hidden="true">${A(`detail.price.shift_label`,e)}</div>
              <rs-segmented
                wrap
                .label=${A(`detail.price.shift_label`,e)}
                .options=${tr.map(t=>({value:String(t),label:t===0?A(`schedule.price_shift_off`,e):nr(t,this.hass)}))}
                .value=${this._selected()}
                @value-changed=${this._onChange}
              ></rs-segmented>`}
      <div class="status">
        <rs-list-row
          icon="mdi:cash-clock"
          .heading=${A(`detail.price.level_now`,e)}
          .value=${A(`settings.price_level_${this.priceLevel||`unknown`}`,e)}
        ></rs-list-row>
        ${!this.touEnabled&&this.priceShift>0?x`<rs-list-row
                icon="mdi:thermometer-lines"
                .heading=${A(`detail.price.shift_now`,e)}
                .value=${this._shiftNowText()}
              ></rs-list-row>`:C}
        ${this.touEnabled?x`<rs-list-row
                  switch
                  wrap
                  .heading=${A(`detail.energy.store_label`,e)}
                  .checked=${this.touStore}
                  @toggle-changed=${e=>this.dispatchEvent(new CustomEvent(`tou-store-changed`,{detail:{value:e.detail}}))}
                ></rs-list-row>
                <p class="intro">${A(`detail.energy.store_hint`,e)}</p>
                ${this.touStore?x`<p class="intro">${this._limitsNote(e)}</p>
                        <div class="label">${A(`tou.room_limits_title`,e)}</div>
                        <div class="limits-grid">
                          ${this._limitField(`heat_min`,A(`tou.limit_heat_min`,e),P(this.hass))}
                          ${this._limitField(`heat_max`,A(`tou.limit_heat_max`,e),P(this.hass))}
                          ${this._limitField(`cool_min`,A(`tou.limit_cool_min`,e),P(this.hass))}
                          ${this._limitField(`cool_max`,A(`tou.limit_cool_max`,e),P(this.hass))}
                          ${this._limitField(`swing`,A(`tou.limit_swing`,e),`Δ${P(this.hass)}`)}
                        </div>
                        <p class="intro">${A(`tou.room_limits_hint`,e)}</p>`:C}`:C}
      </div>
    `}_limitValue(e){let t=this.roomLimits[e];return typeof t==`number`?String(e===`swing`?I(t,this.hass):F(t,this.hass)):``}_limitField(e,t,n){return x`<ha-textfield
      type="number"
      step="0.5"
      .value=${this._limitValue(e)}
      .label=${t}
      .suffix=${n}
      @change=${t=>{let n=t.target.value.trim(),r=null;if(n!==``){let t=parseFloat(n);if(isNaN(t))return;r=e===`swing`?en(t,this.hass):$t(t,this.hass)}this.dispatchEvent(new CustomEvent(`tou-limit-changed`,{detail:{key:`tou_${e}`,value:r}}))}}
    ></ha-textfield>`}_limitsNote(e){let t=mt(this.globalLimits,this.roomLimits);return A(`tou.limits_note`,e,{swing:String(I(t.swing,this.hass)),hmin:String(F(t.heat_min,this.hass)),hmax:String(F(t.heat_max,this.hass)),cmin:String(F(t.cool_min,this.hass)),cmax:String(F(t.cool_max,this.hass)),unit:P(this.hass)})}_selected(){let e=tr.find(e=>Math.abs(this.priceShift-e)<.01);return e===void 0?``:String(e)}_signed(e){return`${new Intl.NumberFormat(j,{maximumFractionDigits:1,signDisplay:`exceptZero`}).format(I(e,this.hass))} ${P(this.hass)}`}_shiftNowText(){let e=this.hass.language,t=this.shiftHeat||0,n=this.shiftCool||0;return this.climateMode===`heat_only`?t?this._signed(t):A(`detail.price.shift_none`,e):this.climateMode===`cool_only`?n?this._signed(n):A(`detail.price.shift_none`,e):!t&&!n?A(`detail.price.shift_none`,e):`${A(`schedule.row_heat`,e)} ${this._signed(t)} · ${A(`schedule.row_cool`,e)} ${this._signed(n)}`}_onChange(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`price-shift-changed`,{detail:{value:Number(e.detail.value)},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],rr.prototype,`hass`,void 0),R([D({type:Number})],rr.prototype,`priceShift`,void 0),R([D({type:String})],rr.prototype,`climateMode`,void 0),R([D({attribute:!1})],rr.prototype,`priceLevel`,void 0),R([D({type:Number})],rr.prototype,`shiftHeat`,void 0),R([D({type:Number})],rr.prototype,`shiftCool`,void 0),R([D({type:Boolean})],rr.prototype,`touEnabled`,void 0),R([D({type:Boolean})],rr.prototype,`touStore`,void 0),R([D({attribute:!1})],rr.prototype,`globalLimits`,void 0),R([D({attribute:!1})],rr.prototype,`roomLimits`,void 0),rr=R([E(`rs-price-shift`)],rr);var ir=[`monday`,`tuesday`,`wednesday`,`thursday`,`friday`,`saturday`,`sunday`],ar=1440,or=[`temperature`,`heat_temperature`,`cool_temperature`];function sr(){return ir.map(()=>[])}function cr(e){let[t=`0`,n=`0`,r=`0`]=String(e).split(`:`),i=Number(t)*3600+Number(n)*60+Number(r);return Number.isFinite(i)?i>=86399?ar:Math.max(0,Math.min(ar,Math.round(i/60))):0}function lr(e){return`${ur(e)}:00`}function ur(e){let t=Math.floor(e/60),n=e%60;return`${String(t).padStart(2,`0`)}:${String(n).padStart(2,`0`)}`}function dr(e){return e.map(e=>`${ur(e.start)}–${ur(e.end)}`).join(`, `)}function fr(e){return[...e].sort((e,t)=>e.start-t.start)}function pr(e){return ir.map(t=>{let n=e[t];return Array.isArray(n)?fr(n.filter(e=>!!e&&typeof e==`object`&&`from`in e&&`to`in e).map(e=>{let t={start:cr(e.from),end:cr(e.to)};return e.data&&typeof e.data==`object`&&Object.keys(e.data).length>0&&(t.data={...e.data}),t})):[]})}function mr(e){let t={};return ir.forEach((n,r)=>{t[n]=fr(e[r]??[]).map(e=>{let t={from:lr(e.start),to:lr(e.end)};return e.data&&Object.keys(e.data).length>0&&(t.data={...e.data}),t})}),t}function hr(e,t){return JSON.stringify(mr(e))===JSON.stringify(mr(t))}function gr(e,t=15){return Math.max(0,Math.min(ar,Math.round(e/t)*t))}function _r(e,t){return{min:t>0?e[t-1].end:0,max:t<e.length-1?e[t+1].start:ar}}function vr(e,t){let n=0;for(let r of fr(e)){if(t>=r.start&&t<r.end)return null;if(r.end<=t)n=r.end;else return{min:n,max:r.start}}return{min:n,max:ar}}function yr(e,t,n,r){return e.map((e,i)=>i===t?fr(e.map((e,t)=>t===n?r:e)):e)}function br(e,t,n,r){let i=e[t],a=i[n];if(!a)return e;let o=a.end-a.start,{min:s,max:c}=_r(i,n),l=Math.max(s,Math.min(r,c-o));return l===a.start?e:yr(e,t,n,{...a,start:l,end:l+o})}function xr(e,t,n,r,i){let a=e[t],o=a[n];if(!o)return e;let{min:s,max:c}=_r(a,n),l=r===`start`?{...o,start:Math.max(s,Math.min(i,o.end-15))}:{...o,end:Math.min(c,Math.max(i,o.start+15))};return l.start===o.start&&l.end===o.end?e:yr(e,t,n,l)}function Sr(e,t,n,r,i){let a=e[t],o=a[n];return!o||r>=i||r<0||i>1440||a.filter((e,t)=>t!==n).some(e=>e.start<i&&r<e.end)?null:yr(e,t,n,{...o,start:r,end:i})}function Cr(e,t,n,r,i){let a=e[t],o=vr(a,Math.min(Math.max(n,0),1439));if(!o||o.max-o.min<15)return null;let s=Math.max(o.min,Math.min(n,r)),c=Math.min(o.max,Math.max(n,r));c-s<15&&(s+15<=o.max?c=s+15:(c=o.max,s=c-15));let l={start:s,end:c};i&&Object.keys(i).length>0&&(l.data={...i});let u=fr([...a,l]);return{week:e.map((e,n)=>n===t?u:e),index:u.indexOf(l)}}function wr(e){let t=fr(e);if(t.length===0)return{start:480,end:600};let n=t[t.length-1];if(1440-n.end>=120)return{start:n.end,end:n.end+120};let r=null,i=0;for(let e of[...t,{start:ar,end:ar}]){let t=e.start-i;t>=15&&(!r||t>r.end-r.start)&&(r={start:i,end:e.start}),i=Math.max(i,e.end)}return r?{start:r.start,end:Math.min(r.end,r.start+120)}:null}function Tr(e,t,n){return e.map((e,r)=>r===t?e.filter((e,t)=>t!==n):e)}function Er(e,t){return e.map((e,n)=>n===t?[]:e)}function Dr(e,t,n){let r=e[t]??[];return e.map((e,i)=>i!==t&&n.includes(i)?r.map(e=>({...e,...e.data?{data:{...e.data}}:{}})):e)}function Or(e,t,n,r,i){let a=e[t]?.[n];if(!a||i<=0||r>=1440)return null;let o=(t+1)%7,s=e[t].filter((e,t)=>t!==n);if(s.some(e=>e.end>r)||e[o].some(e=>e.start<i))return null;let c=(e,t)=>({start:e,end:t,...a.data?{data:{...a.data}}:{}});return e.map((e,n)=>n===t?fr([...s,c(r,ar)]):n===o?fr([...e,c(0,i)]):e)}function kr(e){if(typeof e==`number`&&Number.isFinite(e))return e;if(typeof e==`string`&&e.trim()!==``&&Number.isFinite(Number(e)))return Number(e)}function Ar(e){let t=e.data??{};return{heat:kr(t.heat_temperature),cool:kr(t.cool_temperature),single:kr(t.temperature)}}function jr(e){let t=Ar(e);return t.heat===void 0&&t.cool===void 0&&t.single===void 0}function Mr(e,t,n={heat:!0,cool:!0}){let r={...e??{}};if(t===null)for(let e of or)delete r[e];else{let e=kr(r.temperature);delete r.temperature,e!==void 0&&(n.heat&&t.heat===void 0&&kr(r.heat_temperature)===void 0&&(r.heat_temperature=e),n.cool&&t.cool===void 0&&kr(r.cool_temperature)===void 0&&(r.cool_temperature=e)),t.heat!==void 0&&(r.heat_temperature=t.heat),t.cool!==void 0&&(r.cool_temperature=t.cool)}return Object.keys(r).length>0?r:void 0}function Nr(e,t){let n=Math.round(e/t)*t;return Number(n.toFixed(2))}function Pr(e){let t=e.data?.position;if(t===void 0||t===``||typeof t==`boolean`)return;let n=Number(t);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):void 0}function Fr(e,t){let n=Math.round(Math.max(0,Math.min(100,t)));return{...e??{},position:n}}function Ir(e){return e.every(e=>e.every(e=>Pr(e)!==void 0))?e:e.map(e=>e.map(e=>Pr(e)===void 0?{...e,data:Fr(e.data,0)}:e))}function Lr(e){return e.some(e=>e.some(e=>e.data?.position!==void 0))}function Rr(...e){return e.map(([e,t])=>({start:cr(e),end:cr(t)}))}var zr=e=>[0,1,2,3,4].map(e),Br=[{id:`split`,make:()=>[...zr(()=>Rr([`06:00`,`08:30`],[`17:00`,`22:30`])),Rr([`08:00`,`23:00`]),Rr([`08:00`,`23:00`])]},{id:`day`,make:()=>ir.map(()=>Rr([`07:00`,`22:00`]))},{id:`home`,make:()=>[...zr(()=>Rr([`07:00`,`22:00`])),Rr([`08:00`,`23:00`]),Rr([`08:00`,`23:00`])]}],Vr=[{id:`night`,make:()=>ir.map(()=>Rr([`00:00`,`07:00`],[`22:00`,`24:00`]).map(e=>({...e,data:{position:0}})))}],Hr={weekdays:[0,1,2,3,4],weekend:[5,6],all:[0,1,2,3,4,5,6]};function Ur(e,t=new Date){let n;try{n=new Intl.DateTimeFormat(`en-US`,{timeZone:e,weekday:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).formatToParts(t)}catch{n=new Intl.DateTimeFormat(`en-US`,{weekday:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).formatToParts(t)}let r=e=>n.find(t=>t.type===e)?.value??``;return{day:Math.max(0,[`Mon`,`Tue`,`Wed`,`Thu`,`Fri`,`Sat`,`Sun`].indexOf(r(`weekday`))),minute:Number(r(`hour`))%24*60+Number(r(`minute`))}}var Wr={3:`error.connection_lost`,timeout:`error.timeout`,unauthorized:`error.unauthorized`,not_found:`error.not_found`,invalid_format:`error.invalid_format`,no_coordinator:`error.no_coordinator`,no_model:`error.no_model`,invalid_entity:`error.invalid_entity`,duplicate_entity:`error.duplicate_entity`,duplicate_group_id:`error.duplicate_group_id`,invalid_member:`error.invalid_member`,duplicate_member:`error.duplicate_member`,invalid_master_entity:`error.invalid_master_entity`,master_in_members:`error.master_in_members`,master_is_other_member:`error.master_is_other_member`,duplicate_master:`error.duplicate_master`,invalid_action_script:`error.invalid_action_script`,schedule_no_entity:`error.schedule_no_entity`,revision_conflict:`error.revision_conflict`,invalid_map:`error.invalid_map`},Gr=class extends Error{constructor(e,t=e){super(t),this.code=e}};function V(e,t,n){if(e===3)return A(`error.connection_lost`,n);let r=e??{},i=r.code??r.error?.code,a=i===void 0?void 0:Wr[String(i)];if(a)return A(a,n);let o=r.message??r.error?.message;return typeof o==`string`&&o?o:t}function Kr(e,t){return e.states[t]?.attributes?.editable===!0}function qr(e){return e.user?.is_admin===!0}async function Jr(e){let t=await e.callWS({type:`config/entity_registry/list`}),n=new Map;for(let e of t)e.platform===`schedule`&&n.set(e.unique_id,e.entity_id);return n}async function Yr(e,t){return pr((await e.callWS({type:`call_service`,domain:`schedule`,service:`get_schedule`,target:{entity_id:t},return_response:!0})).response?.[t]??{})}async function Xr(e,t){let n=e.states[t]?.attributes?.friendly_name||t;if(Kr(e,t)){let[n,r]=await Promise.all([Jr(e),e.callWS({type:`schedule/list`})]);for(let e of r)if(n.get(e.id)===t)return{entityId:t,itemId:e.id,name:e.name,icon:e.icon,week:pr(e),snapshot:Zr(e)}}return{entityId:t,itemId:null,name:n,week:await Yr(e,t),snapshot:``}}function Zr(e){let t=mr(pr(e));for(let e of Object.values(t))for(let t of e)t.data&&=Object.fromEntries(Object.entries(t.data).sort(([e],[t])=>e<t?-1:1));return JSON.stringify({name:e.name,icon:e.icon??``,week:t})}async function Qr(e,t){return(await e.callWS({type:`schedule/list`})).find(e=>e.id===t)??null}async function $r(e,t,n,r,i){return e.callWS({type:`schedule/update`,schedule_id:t,name:n,...r?{icon:r}:{},...mr(i)})}async function ei(e,t,n){let r=await e.callWS({type:`schedule/create`,name:t,icon:`mdi:calendar-clock`,...mr(n)});for(let t=0;t<10;t++){let t=(await Jr(e)).get(r.id);if(t)return t;await new Promise(e=>setTimeout(e,300))}throw new Gr(`schedule_no_entity`)}async function ti(e,t){await e.callWS({type:`schedule/delete`,schedule_id:t})}T(),k(),z();var ni=class extends w{constructor(...e){super(...e),this.options=[],this.selected=``}static{this.styles=l`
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
  `}render(){return x`
      <div class="radio-group">
        ${this.options.map(e=>x`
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
    `}_onRadioChange(e){let t=e.target;t.checked&&this.dispatchEvent(new CustomEvent(`selected-changed`,{detail:t.value,bubbles:!0,composed:!0}))}};R([D({type:Array})],ni.prototype,`options`,void 0),R([D({type:String})],ni.prototype,`selected`,void 0),ni=R([E(`rs-radio-group`)],ni),T(),k(),z();var ri=class extends w{constructor(...e){super(...e),this.defaultName=``,this.kind=`climate`,this.plain=!1,this._name=``,this._template=``,this._busy=!1,this._error=``,this._create=async()=>{let e=this._name.trim();if(e&&!this._busy){this._busy=!0,this._error=``;try{let t=this._templates().find(e=>e.id===this._template),n=await ei(this.hass,e,t?t.make():sr());this.dispatchEvent(new CustomEvent(`schedule-created`,{detail:{entityId:n,kind:this.kind}}))}catch(e){let t=this.hass.language;this._error=V(e,A(`schedule_editor.create_error`,t),t)}finally{this._busy=!1}}}}connectedCallback(){super.connectedCallback(),this._name=this.defaultName}firstUpdated(){this.renderRoot.querySelector(`ha-textfield`)?.focus()}render(){let e=this.hass.language;return x`<div class="create">
      <ha-textfield
        .label=${A(`schedule_editor.name`,e)}
        .value=${this._name}
        required
        autocomplete="off"
        @input=${e=>this._name=e.target.value}
        @keydown=${e=>e.key===`Enter`&&this._create()}
      ></ha-textfield>
      <span class="create-label">${A(`schedule_editor.start_with`,e)}</span>
      <rs-radio-group
        .options=${[{value:``,label:A(`schedule_editor.tpl_empty`,e)},...this._templates().map(t=>({value:t.id,label:`${A(`schedule_editor.tpl_${t.id}`,e)} (${A(`schedule_editor.tpl_${t.id}_sub`,e)})`}))]}
        .selected=${this._template}
        @selected-changed=${e=>{e.stopPropagation(),this._template=e.detail}}
      ></rs-radio-group>
      ${this._error?x`<span class="create-error" role="alert">${this._error}</span>`:C}
      <div class="create-actions">
        <ha-button
          appearance="plain"
          ?disabled=${this._busy}
          @click=${()=>this.dispatchEvent(new CustomEvent(`create-cancelled`))}
          >${A(`detail.cancel`,e)}</ha-button
        >
        <ha-button .loading=${this._busy} ?disabled=${!this._name.trim()} @click=${this._create}
          >${A(`schedule_editor.create_confirm`,e)}</ha-button
        >
      </div>
    </div>`}_templates(){return this.kind===`cover`?Vr:Br}willUpdate(e){e.has(`kind`)&&!this._templates().some(e=>e.id===this._template)&&(this._template=``)}static{this.styles=[L,$n,l`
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
    `]}};R([D({attribute:!1})],ri.prototype,`hass`,void 0),R([D({type:String})],ri.prototype,`defaultName`,void 0),R([D({type:String})],ri.prototype,`kind`,void 0),R([D({type:Boolean,reflect:!0})],ri.prototype,`plain`,void 0),R([O()],ri.prototype,`_name`,void 0),R([O()],ri.prototype,`_template`,void 0),R([O()],ri.prototype,`_busy`,void 0),R([O()],ri.prototype,`_error`,void 0),ri=R([E(`rs-schedule-create`)],ri),T(),k(),z();var ii=[0,6,12,18,24],ai=class extends w{constructor(...e){super(...e),this.blocks=[],this.nowMinute=-1,this.color=`var(--rs-heat)`,this.label=``}static{this.styles=[L,Tn,l`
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
    `]}render(){let e=e=>`${e/ar*100}%`;return x`
      <span class="sr-only">${this.label}</span>
      <div class="track" aria-hidden="true" style="--block-color:${this.color}">
        ${this.blocks.map(t=>x`<span
              class="block"
              style="left:${e(t.start)};width:${e(t.end-t.start)}"
            ></span>`)}
        ${this.nowMinute>=0?x`<span class="now" style="left:${e(this.nowMinute)}"></span>`:C}
      </div>
      <div class="axis" aria-hidden="true">
        ${ii.map(t=>x`<span
              class=${t===0?`first`:t===24?`last`:``}
              style="left:${e(t*60)}"
              >${t}</span
            >`)}
      </div>
    `}};R([D({attribute:!1})],ai.prototype,`blocks`,void 0),R([D({type:Number})],ai.prototype,`nowMinute`,void 0),R([D({type:String})],ai.prototype,`color`,void 0),R([D({type:String})],ai.prototype,`label`,void 0),ai=R([E(`rs-day-timeline`)],ai),T(),k(),z();var oi=[`monday`,`tuesday`,`wednesday`,`thursday`,`friday`,`saturday`,`sunday`],si={heat:{label:`schedule.preheat_label`,sub:`detail.schedule.preheat_sub`,hint:`schedule.preheat_hint`},cool:{label:`schedule.precool_label`,sub:`detail.schedule.precool_sub`,hint:`schedule.precool_hint`},both:{label:`schedule.preheat_precool_label`,sub:`detail.schedule.preheat_precool_sub`,hint:`schedule.preheat_precool_hint`}},H=class extends Qn{constructor(...e){super(...e),this.schedules=[],this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.climateMode=`auto`,this.scheduleTempWarnings=[],this.preheatEnabled=!0,this.preheatSides=``,this.followDeviceSetpoint=!1,this.deviceOverrideHold=null,this.priceShift=0,this.priceConfigured=!1,this.touEnabled=!1,this.touStore=!1,this.scheduleOffAction=`eco`,this.presenceAwayAction=`eco`,this.presenceActive=!1,this.occupancyEco=!1,this.roomName=``,this._creating=!1,this._week=null,this._now=Ur(void 0),this._weekKey=``,this._kind=`climate`}set scheduleSelectorEntity(e){this.selectorEntity=e}get scheduleSelectorEntity(){return this.selectorEntity}set activeScheduleIndex(e){this.activeIndex=e}get activeScheduleIndex(){return this.activeIndex}connectedCallback(){super.connectedCallback(),this._tick(),this._clock=setInterval(()=>this._tick(),6e4)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._clock),this._weekKey=``}_tick(){this._now=Ur(this.hass?.config?.time_zone)}willUpdate(e){super.willUpdate(e),e.has(`hass`)&&!e.get(`hass`)&&this._tick()}updated(e){super.updated(e),this._loadWeek()}_loadWeek(){if(this.editing||!this.hass)return;let e=this.schedules.findIndex((e,t)=>this._getScheduleState(t,this.schedules.length)===`active`),t=e>=0?this.schedules[e].entity_id:``,n=t?this.hass.states[t]:void 0,r=n&&n.state!==`unavailable`?`${t}|${n.last_updated}`:``;r!==this._weekKey&&(this._weekKey=r,r?Yr(this.hass,t).then(e=>{this._weekKey===r&&(this._week=e)},()=>{this._weekKey===r&&(this._week=null)}):this._week=null)}static{this.styles=[Qn.sharedStyles,$n,l`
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
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=this.schedules.length>=2,n=P(this.hass),r=e=>on(e,this.hass,0,1),i=(e,t)=>this.climateMode===`auto`?`${r(e)}–${r(t)}\u00a0${n}`:`${r(this.climateMode===`cool_only`?t:e)}\u00a0${n}`,a=e=>t=>this._onEditClick(t,e);return x`
      ${this.schedules.length>0?this.schedules.map((n,r)=>{let i=this._getScheduleState(r,this.schedules.length),o=this._getFriendlyName(n.entity_id);return x`
                <rs-list-row
                  clickable
                  chevron
                  icon="mdi:calendar-clock"
                  icon-label=${A(`detail.more_info`,e)}
                  .iconColor=${i===`active`?`var(--primary-color)`:``}
                  .heading=${t?`${r+1} · ${o}`:o}
                  .secondary=${[this._getStatusText(r,i),this._usage(n.entity_id)].filter(Boolean).join(` · `)}
                  @row-click=${a(`schedule`)}
                  @icon-click=${()=>this._openEntityInfo(n.entity_id)}
                  >${i===`active`?this._renderToday():C}</rs-list-row
                >
                ${this._renderRejectedTempWarning(i,!0)}
              `}):x`<rs-list-row
              clickable
              plain-icon
              variant="primary"
              icon="mdi:plus"
              .heading=${A(`detail.schedule.add`,e)}
              .secondary=${A(`schedule.no_schedules`,e)}
              @row-click=${a(`schedule`)}
            ></rs-list-row>`}
      ${this.scheduleSelectorEntity?x`<rs-list-row
              clickable
              chevron
              icon="mdi:swap-horizontal-circle-outline"
              icon-label=${A(`detail.more_info`,e)}
              .heading=${this._getFriendlyName(this.scheduleSelectorEntity)}
              .secondary=${A(`schedule.view_selector_prefix`,e).replace(/:\s*$/,``)}
              .value=${this.selectorStateText()}
              @row-click=${a(`schedule`)}
              @icon-click=${()=>this._openEntityInfo(this.scheduleSelectorEntity)}
            ></rs-list-row>`:C}
      <rs-list-row
        clickable
        chevron
        icon="mdi:sofa"
        .heading=${A(`override.comfort`,e)}
        .secondary=${this._comfortSub()}
        .value=${i(this.comfortHeat,this.comfortCool)}
        @row-click=${a(`temperatures`)}
      ></rs-list-row>
      <rs-list-row
        clickable
        chevron
        icon="mdi:leaf"
        .heading=${A(`override.eco`,e)}
        .secondary=${this._ecoSub()}
        .value=${i(this.ecoHeat,this.ecoCool)}
        @row-click=${a(`temperatures`)}
      ></rs-list-row>
      ${this.preheatSides?x`<rs-list-row
              switch
              wrap
              icon="mdi:clock-fast"
              .heading=${A(si[this.preheatSides].label,e)}
              .secondary=${A(si[this.preheatSides].sub,e)}
              .checked=${this.preheatEnabled}
              @toggle-changed=${e=>this._fireValue(`preheat-changed`,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${A(si[this.preheatSides].hint,e)}
              ></rs-info-icon>
            </rs-list-row>`:C}
      <rs-list-row
        switch
        wrap
        icon="mdi:gesture-tap"
        .heading=${A(`schedule.follow_device_setpoint_label`,e)}
        .secondary=${this._followSub(e)}
        .checked=${this.followDeviceSetpoint}
        @toggle-changed=${e=>this._fireValue(`follow-device-setpoint-changed`,e.detail)}
      >
        <rs-info-icon
          slot="end"
          .text=${A(`schedule.follow_device_setpoint_hint`,e)}
        ></rs-info-icon>
      </rs-list-row>
      ${this.priceConfigured||this.touEnabled?x`<rs-list-row
              clickable
              chevron
              icon="mdi:cash-clock"
              .heading=${A(`schedule.price_shift_label`,e)}
              .secondary=${A(`detail.schedule.price_sub`,e)}
              .value=${this.touEnabled?A(this.touStore?`detail.energy.store_label`:`schedule.price_shift_off`,e):this.priceShift>0?nr(this.priceShift,this.hass):A(`schedule.price_shift_off`,e)}
              @row-click=${a(`price`)}
            ></rs-list-row>`:C}
    `}_renderToday(){if(!this._week)return C;let e=this.hass.language,t=this._week[this._now.day]??[],n=dr(t);return x`<rs-day-timeline
      slot="secondary"
      .blocks=${t}
      .nowMinute=${this._now.minute}
      .color=${this.climateMode===`cool_only`?`var(--rs-cool)`:`var(--rs-heat)`}
      .label=${n?A(`schedule.today_blocks`,e,{times:n}):A(`schedule.today_none`,e)}
    ></rs-day-timeline>`}_comfortSub(){let e=this.hass.language;return this.schedules.length?A(`detail.schedule.comfort_sub`,e):A(this.presenceActive?`detail.schedule.comfort_sub_home`:`detail.schedule.comfort_sub_always`,e)}_ecoSub(){let e=this.hass.language,t=[];return this.schedules.length&&this.scheduleOffAction===`eco`&&t.push(A(`detail.schedule.when_schedule_off`,e)),this.presenceActive&&this.presenceAwayAction===`eco`&&t.push(A(`detail.schedule.when_away`,e)),this.occupancyEco&&t.push(A(`detail.schedule.when_empty`,e)),t.length?A(`detail.schedule.eco_sub`,e,{when:new Intl.ListFormat(j,{type:`disjunction`}).format(t)}):A(`detail.schedule.eco_sub_manual`,e)}_followSub(e){return this.deviceOverrideHold==null?A(this.schedules.length?`detail.schedule.follow_sub`:`detail.schedule.follow_sub_no_schedule`,e):this.deviceOverrideHold===0?A(`detail.schedule.follow_sub_perm`,e):A(`detail.schedule.follow_sub_hold`,e,{time:kt(this.deviceOverrideHold/60,e)})}_onEditClick(e,t){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{detail:{part:t},bubbles:!0,composed:!0}))}_fireValue(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{value:t},bubbles:!0,composed:!0}))}_renderEditMode(){let e=this.hass.language;return x`
      ${this._renderScheduleList()} ${this._renderAddSource()}
      ${this._renderSelectorSection(this.schedules.length,A(`schedule.selector_label`,e),``,A(`schedule.selector_warning`,e),e=>this._onSelectorEntityChange(e))}
    `}_renderAddSource(){let e=this.hass.language,t=new Set(this.schedules.map(e=>e.entity_id));return x`
      ${qr(this.hass)?this._renderCreate():C}
      ${this._renderAddRow(A(`schedule_editor.add_existing`,e),this._getAvailableEntities(t),e=>this._addSchedule(e))}
    `}_renderCreate(){let e=this.hass.language;return this._creating?x`<rs-schedule-create
      .hass=${this.hass}
      .defaultName=${this.roomName}
      @create-cancelled=${()=>this._creating=!1}
      @schedule-created=${e=>{this._creating=!1,this._emitSchedules([...this.schedules,{entity_id:e.detail.entityId}]),this._openEditor(e.detail.entityId)}}
    ></rs-schedule-create>`:x`<rs-list-row
        class="create-row"
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`schedule_editor.create`,e)}
        @row-click=${this._startCreate}
      ></rs-list-row>`}_startCreate(){this._creating=!0}_renderEditorButton(e){let t=this.hass.language,n=qr(this.hass)&&Kr(this.hass,e);return this.hass.states[e]?x`<ha-button appearance="outlined" @click=${()=>this._openEditor(e)}>
      <ha-icon slot="start" .icon=${n?`mdi:pencil`:`mdi:eye-outline`}></ha-icon>
      ${A(n?`schedule_editor.edit`:`schedule_editor.view`,t)}
    </ha-button>`:C}_openEditor(e){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderScheduleList(){let e=this.hass.language,t=this.schedules.length;return t===0?x`<div class="no-schedules">${A(`schedule.no_schedules`,e)}</div>`:x`
      <div class="schedule-list">
        ${this.schedules.map((e,n)=>{let r=this._getScheduleState(n,t);return x`
            <div class="schedule-row ${r}">
              ${t>=2?x`<span class="schedule-number">${n+1}</span>`:C}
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
    `}_renderRejectedTempWarning(e,t=!1){if(e!==`active`)return C;let n=this.scheduleTempWarnings??[];if(n.length===0)return C;let r=rn(5,35,this.hass);return x`
      <div class="inline-warning ${t?`in-list`:``}">
        <ha-icon icon="mdi:alert-outline"></ha-icon>
        ${A(`schedule.block_temp_rejected`,this.hass.language,{values:n.map(e=>this._formatWarning(e)).join(`, `),min:r.min,max:r.max,unit:P(this.hass)})}
      </div>
    `}_formatWarning(e){let t=oi.indexOf(e.day),n=e.from.slice(0,5);if(t>=0){let e=new Date(Date.UTC(2024,0,1+t));n=`${new Intl.DateTimeFormat(j,{weekday:`short`,timeZone:`UTC`}).format(e)} ${n}`}return`${e.value} (${n})`}_readBlockTemps(e){let t=this.hass?.states?.[this.schedules[e].entity_id]?.attributes??{},n=e=>e!=null&&an(e,this.hass)?e:void 0;return{blockTemp:n(t.temperature),heatTemp:n(t.heat_temperature),coolTemp:n(t.cool_temperature)}}_getStatusText(e,t){let n=this.hass.language;if(t===`unreachable`)return A(`schedule.state_unreachable`,n);if(t===`inactive`)return A(`schedule.state_inactive`,n);let r=this.schedules[e],i=this.hass?.states?.[r.entity_id];if(!i)return A(`schedule.state_active`,n);let a=P(this.hass),o=e=>M(e,0,1),s=e=>on(e,this.hass,0,1),c=(e,t)=>this.climateMode===`auto`?`${e}–${t}\u00a0${a}`:`${this.climateMode===`cool_only`?t:e}\u00a0${a}`;if(i.state===`on`){let{blockTemp:t,heatTemp:r,coolTemp:i}=this._readBlockTemps(e);return t==null?r!=null||i!=null?A(`schedule.from_schedule`,n,{temp:c(r==null?s(this.comfortHeat):o(r),i==null?s(this.comfortCool):o(i))}):A(`schedule.fallback`,n,{temp:c(s(this.comfortHeat),s(this.comfortCool))}):A(`schedule.from_schedule`,n,{temp:`${o(t)}\u00a0${a}`})}return this.scheduleOffAction===`off`?A(`schedule.off_detail`,n):A(`schedule.eco_detail`,n,{temp:c(s(this.ecoHeat),s(this.ecoCool))})}_addSchedule(e){this._emitSchedules([...this.schedules,{entity_id:e}])}_removeSchedule(e){this._emitSchedules(this.schedules.filter((t,n)=>n!==e))}_moveSchedule(e,t){let n=e+t;if(n<0||n>=this.schedules.length)return;let r=[...this.schedules];[r[e],r[n]]=[r[n],r[e]],this._emitSchedules(r)}_emitSchedules(e){this.dispatchEvent(new CustomEvent(`schedules-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_onSelectorEntityChange(e){this.dispatchEvent(new CustomEvent(`schedule-selector-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],H.prototype,`schedules`,void 0),R([D({type:String})],H.prototype,`scheduleSelectorEntity`,null),R([D({type:Number})],H.prototype,`activeScheduleIndex`,null),R([D({type:Number})],H.prototype,`comfortHeat`,void 0),R([D({type:Number})],H.prototype,`comfortCool`,void 0),R([D({type:Number})],H.prototype,`ecoHeat`,void 0),R([D({type:Number})],H.prototype,`ecoCool`,void 0),R([D({type:String})],H.prototype,`climateMode`,void 0),R([D({attribute:!1})],H.prototype,`scheduleTempWarnings`,void 0),R([D({type:Boolean})],H.prototype,`preheatEnabled`,void 0),R([D({type:String})],H.prototype,`preheatSides`,void 0),R([D({type:Boolean})],H.prototype,`followDeviceSetpoint`,void 0),R([D({type:Number})],H.prototype,`deviceOverrideHold`,void 0),R([D({type:Number})],H.prototype,`priceShift`,void 0),R([D({type:Boolean})],H.prototype,`priceConfigured`,void 0),R([D({type:Boolean})],H.prototype,`touEnabled`,void 0),R([D({type:Boolean})],H.prototype,`touStore`,void 0),R([D({type:String})],H.prototype,`scheduleOffAction`,void 0),R([D({type:String})],H.prototype,`presenceAwayAction`,void 0),R([D({type:Boolean})],H.prototype,`presenceActive`,void 0),R([D({type:Boolean})],H.prototype,`occupancyEco`,void 0),R([D({type:String})],H.prototype,`roomName`,void 0),R([O()],H.prototype,`_creating`,void 0),R([O()],H.prototype,`_week`,void 0),R([O()],H.prototype,`_now`,void 0),H=R([E(`rs-schedule-settings`)],H),T();var ci=l`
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
`;T(),k(),z();var li=class extends w{constructor(...e){super(...e),this.value=0,this.min=-1/0,this.max=1/0,this.step=1,this.label=``,this.display=``,this.disabled=!1,this.language=``}static{this.styles=[L,l`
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
    `]}get _atMin(){return this.value-this.step<this.min-1e-9}get _atMax(){return this.value+this.step>this.max+1e-9}render(){let e=this.language||_t();return x`<div class="stepper" role="group" aria-label=${this.label}>
      <button
        type="button"
        aria-label=${A(`common.decrease`,e)}
        aria-disabled=${this._atMin?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${()=>this._step(-1)}
      >
        <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
      </button>
      <output aria-live="polite">${this.display||String(this.value)}</output>
      <button
        type="button"
        aria-label=${A(`common.increase`,e)}
        aria-disabled=${this._atMax?`true`:`false`}
        ?disabled=${this.disabled}
        @click=${()=>this._step(1)}
      >
        <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
      </button>
    </div>`}_step(e){if(this.disabled||(e<0?this._atMin:this._atMax))return;let t=this.value+e*this.step,n=Number((Math.round(t/this.step)*this.step).toFixed(2)),r=Math.min(this.max,Math.max(this.min,n));r!==this.value&&this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:r},bubbles:!0}))}};R([D({type:Number})],li.prototype,`value`,void 0),R([D({type:Number})],li.prototype,`min`,void 0),R([D({type:Number})],li.prototype,`max`,void 0),R([D({type:Number})],li.prototype,`step`,void 0),R([D({type:String})],li.prototype,`label`,void 0),R([D({type:String})],li.prototype,`display`,void 0),R([D({type:Boolean,reflect:!0})],li.prototype,`disabled`,void 0),R([D({type:String})],li.prototype,`language`,void 0),li=R([E(`rs-stepper`)],li),T();function ui(e){let{hass:t,side:n,label:r}=e,i=Zt(t)?1:.5,a=Math.round(F(e.celsius,t)/i)*i;return x`<div class="temp-row ${n}">
    <span
      ><ha-icon icon=${n===`heat`?`mdi:fire`:`mdi:snowflake`} aria-hidden="true"></ha-icon
      >${r}</span
    >
    <rs-stepper
      .language=${t.language}
      .label=${e.ariaLabel||r}
      .value=${a}
      .min=${Math.ceil(F(5,t))}
      .max=${Math.floor(F(35,t))}
      .step=${i}
      .display=${`${M(a,0,1)}\u00a0${P(t)}`}
      @value-changed=${n=>e.onChange($t(n.detail.value,t))}
    ></rs-stepper>
  </div>`}T(),k(),z();var di=class extends w{constructor(...e){super(...e),this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.climateMode=`auto`,this._onComfortHeat=e=>{this._fire(`comfort-heat-changed`,e),this.comfortCool<e&&this._fire(`comfort-cool-changed`,e)},this._onComfortCool=e=>{this._fire(`comfort-cool-changed`,e),this.comfortHeat>e&&this._fire(`comfort-heat-changed`,e)},this._onEcoHeat=e=>{this._fire(`eco-heat-changed`,e),this.ecoCool<e&&this._fire(`eco-cool-changed`,e)},this._onEcoCool=e=>{this._fire(`eco-cool-changed`,e),this.ecoHeat>e&&this._fire(`eco-heat-changed`,e)}}static{this.styles=[L,ci,l`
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
    `]}render(){let e=this.hass.language,t=this.climateMode!==`cool_only`,n=this.climateMode!==`heat_only`,r=(r,i,a,o,s,c)=>{let l=(t,n,i,a)=>{let o=A(n,e);return ui({hass:this.hass,side:t,label:o,ariaLabel:`${r}, ${o}`,celsius:i,onChange:a})};return x`<section class="level">
        <h4 class="level-title">${r}<rs-info-icon .text=${i}></rs-info-icon></h4>
        ${t?l(`heat`,`schedule_editor.heat_below`,a,s):C}
        ${n?l(`cool`,`schedule_editor.cool_above`,o,c):C}
      </section>`};return x`
      ${r(A(`schedule.column_comfort`,e),A(`schedule.comfort_hint`,e),this.comfortHeat,this.comfortCool,this._onComfortHeat,this._onComfortCool)}
      ${r(A(`schedule.column_eco`,e),A(`schedule.eco_hint`,e),this.ecoHeat,this.ecoCool,this._onEcoHeat,this._onEcoCool)}
    `}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:{value:t},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],di.prototype,`hass`,void 0),R([D({type:Number})],di.prototype,`comfortHeat`,void 0),R([D({type:Number})],di.prototype,`comfortCool`,void 0),R([D({type:Number})],di.prototype,`ecoHeat`,void 0),R([D({type:Number})],di.prototype,`ecoCool`,void 0),R([D({type:String})],di.prototype,`climateMode`,void 0),di=R([E(`rs-target-temps`)],di);var fi=[`name`,`tier`,`edge`,`action`,`heat`,`cool`,`until`,`minutes`,`clock`,`days`,`between`];function pi(e){return{id:e.id,rule_id:e.rule_id,enabled:e.enabled??!0}}function mi(e,t){let n=Object.entries(t).filter(([e,t])=>fi.includes(e)&&t!==void 0);return{...pi(e),definition:Object.fromEntries(n)}}function hi(e){return e.definition?mi(e,e.definition):pi(e)}function gi(e){return e.map(hi)}T(),k(),z();var _i,vi=[`peak`,`mid`,`off`,`ultra_low`],yi=`any`,bi=`__new__`,xi=[`set`,`raise`,`lower`,`arrive`,`change_mode`],Si=[`tier_window`,`minutes`,`clock`],Ci=[`fan_only`,`off`,`dry`,`device_auto`,`auto`,`heat_only`,`cool_only`],wi=[{value:`monday`,abbr:`Mo`,key:`mon`},{value:`tuesday`,abbr:`Tu`,key:`tue`},{value:`wednesday`,abbr:`We`,key:`wed`},{value:`thursday`,abbr:`Th`,key:`thu`},{value:`friday`,abbr:`Fr`,key:`fri`},{value:`saturday`,abbr:`Sa`,key:`sat`},{value:`sunday`,abbr:`Su`,key:`sun`}],Ti=`M10,6L8.59,7.41L13.17,12L8.59,16.59L10,18L16,12L10,6Z`,Ei=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,Di=`M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z`,Oi=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`;function ki(){return self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`}var Ai=class extends w{static{_i=this}constructor(...e){super(...e),this.editing=!1,this.scheduleEnabled=!1,this.rows=[],this.rules=[],this.extraTiers=[],this.allRooms={},this.areaId=``,this._expanded={},this._pending={},this._drafts=[]}get _allRows(){return[...this.rows,...this._drafts]}static{this.styles=[$n,l`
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
    `]}connectedCallback(){super.connectedCallback(),customElements.get(`ha-combo-box`)||customElements.whenDefined(`ha-combo-box`).then(()=>this.requestUpdate())}render(){let e=this.hass.language;return this.editing?x`
      <rs-list-row
        switch
        .heading=${A(`tou.schedule_enabled_label`,e)}
        .checked=${this.scheduleEnabled}
        @toggle-changed=${e=>this._emit(`tou_schedule_enabled`,e.detail)}
      ></rs-list-row>
      <div class="hint">${A(`tou.schedule_hint`,e)}</div>
      ${this.scheduleEnabled?x`
              ${this._allRows.map(t=>this._renderRowEditor(t,e))}
              ${this._allRows.length>1?x`<div class="hint">${A(`tou.row_priority_note`,e)}</div>`:C}
              <div class="picker">
                <ha-select
                  .value=${``}
                  .label=${A(`tou.pick_rule`,e)}
                  .options=${[{value:bi,label:A(`tou.new_rule`,e)},...this.rules.map(e=>({value:e.id,label:e.name||e.id}))]}
                  @selected=${e=>{let t=Gn(e);t&&(t===bi?this._addNewRule():this._addFromRule(t),requestAnimationFrame(()=>{e.target.value=``}))}}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                ></ha-select>
                <div class="hint">${A(`tou.pick_rule_hint`,e)}</div>
              </div>
            `:C}
    `:this.rows.length===0?x`<div class="view-body" @click=${this._fireEdit}>
          <div class="hint">${A(`tou.schedule_empty`,e)}</div>
        </div>`:x`<div class="view-body" @click=${this._fireEdit}>
        ${this.rows.map(t=>this._renderViewRow(t,e))}
        ${this.scheduleEnabled?C:x`<div class="hint">${A(`tou.schedule_off_hint`,e)}</div>`}
      </div>`}_fireEdit(){this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_renderViewRow(e,t){let n=this._defOf(e);return n?x`
      <div class="row-item ${e.enabled?``:`off`}">
        <div class="row-summary">
          ${n.name?x`<span class="row-name">${n.name}</span> · `:C}${this._summarize(n,t)}
        </div>
      </div>
    `:x`<div class="row-item off">
        <div class="row-summary missing">${A(`tou.rule_missing`,t)}</div>
      </div>`}_renderRowEditor(e,t){let n=!!this._expanded[e.id],r=this._defOf(e),i=this._isSavedRow(e.id),a=this.rows.findIndex(t=>t.id===e.id),o=x`
      <div class="row-head">
        <ha-icon-button
          .path=${n?Ei:Ti}
          .label=${A(`tou.schedule_title`,t)}
          @click=${()=>this._toggleExpanded(e.id)}
        ></ha-icon-button>
        <div class="row-summary" @click=${()=>this._toggleExpanded(e.id)}>
          ${r?x`${r.name?x`<span class="row-name">${r.name}</span> · `:C}${this._summarize(r,t)}`:x`<span class="missing">${A(`tou.rule_missing`,t)}</span>`}
        </div>
        ${i?x`
                <ha-icon-button
                  .path=${Di}
                  .label=${A(`tou.row_up`,t)}
                  .disabled=${a<=0}
                  @click=${()=>this._moveRow(e.id,-1)}
                ></ha-icon-button>
                <ha-icon-button
                  .path=${Ei}
                  .label=${A(`tou.row_down`,t)}
                  .disabled=${a<0||a>=this.rows.length-1}
                  @click=${()=>this._moveRow(e.id,1)}
                ></ha-icon-button>
              `:C}
        <ha-icon-button
          .path=${Oi}
          .label=${A(`tou.override_delete`,t)}
          @click=${()=>this._removeRowById(e.id)}
        ></ha-icon-button>
      </div>
    `;if(!n)return x`<div class="row-card">${o}</div>`;if(!r)return x`<div class="row-card">
        ${o}
        <div class="missing">${A(`tou.rule_missing`,t)}</div>
      </div>`;let s=this._usageCount(e.rule_id),c=r.action===`raise`||r.action===`lower`,l=r.action===`change_mode`,u=t=>this._updateDef(e.id,t),d=rn(5,35,this.hass),f=e=>l?A(`tou.override_side.${e}`,t):`${A(`tou.override_side.${e}`,t)}${c?` Δ${P(this.hass)}`:` ${P(this.hass)}`}`;return x`
      <div class="row-card">
        ${o} ${this._renderNameField(e,r,t)}
        <div class="hint">
          ${customElements.get(`ha-combo-box`)?A(`tou.override_name_hint`,t):A(`tou.rename_hint`,t)}
          ${s>1?x`<div class="usage-hint">
                  ${A(`tou.rule_used_in`,t,{count:s})}
                </div>`:C}
        </div>

        <ha-select
          .label=${A(`tou.override_action_label`,t)}
          .value=${r.action}
          .options=${xi.map(e=>({value:e,label:A(`tou.override_action.${e}`,t)}))}
          @selected=${e=>{let t=Gn(e);t!==null&&(t===`arrive`?u({action:t,until:`tier_window`,clock:``}):t===`change_mode`?u({action:t,heat:`fan_only`,cool:null}):r.action===`change_mode`?u({action:t,heat:null,cool:null}):u({action:t}))}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
          style="width:100%"
        ></ha-select>

        ${r.action===`arrive`?this._renderArriveAnchors(e,r,t):x`
                <div class="anchor-grid">
                  <ha-select
                    .label=${A(`tou.override_tier`,t)}
                    .value=${r.tier}
                    .options=${[{value:yi,label:A(`tou.tier_any`,t)},...this._tierOptions(t)]}
                    @selected=${e=>{let t=Gn(e);t!==null&&u({tier:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                  <ha-select
                    .label=${A(`tou.override_edge_label`,t)}
                    .value=${r.edge}
                    .options=${[`start`,`end`].map(e=>({value:e,label:A(`tou.override_edge.${e}`,t)}))}
                    @selected=${e=>{let t=Gn(e);t!==null&&u({edge:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                </div>
              `}

        ${l?this._renderChangeModeGrid(e,r,t,f):x`
                <div class="temp-grid">
          ${[`heat`,`cool`].map(e=>{let n=e===`heat`?r.heat:r.cool,i=n===`comfort`||n===`eco`?n:``,a=t=>u({[e]:t});return c?x`<ha-textfield
                type="number"
                .value=${n==null?``:String(I(n,this.hass))}
                .label=${f(e)}
                min=${d.min}
                max=${d.max}
                step=${nn(this.hass)}
                @change=${e=>{let t=e.target.value.trim();if(t===``)a(null);else{let e=parseFloat(t);isNaN(e)||a(en(e,this.hass))}}}
              ></ha-textfield>`:x`<div class="temp-side">
              <ha-select
                .label=${f(e)}
                .value=${i||`fixed`}
                .options=${[{value:`fixed`,label:A(`tou.value_fixed`,t)},{value:`comfort`,label:A(`tou.value_comfort`,t)},{value:`eco`,label:A(`tou.value_eco`,t)}]}
                @selected=${t=>{let n=Gn(t);n===`comfort`||n===`eco`?a(n):n===`fixed`&&i&&a(this._roomTarget(e,i))}}
                @closed=${e=>e.stopPropagation()}
                fixedMenuPosition
              ></ha-select>
              ${i?C:x`<ha-textfield
                      type="number"
                      .value=${n==null?``:String(F(n,this.hass))}
                      min=${d.min}
                      max=${d.max}
                      step=${nn(this.hass)}
                      @change=${e=>{let t=e.target.value.trim();if(t===``)a(null);else{let e=parseFloat(t);isNaN(e)||a($t(e,this.hass))}}}
                    ></ha-textfield>`}
            </div>`})}
        </div>
        <div class="hint">${A(`tou.override_sides_hint`,t)}</div>
              `}

        ${r.action===`arrive`?x`
                ${this._isTimeArrive(r)?x`<ha-textfield
                        .value=${r.clock??``}
                        .label=${A(`tou.override_arrive_at`,t)}
                        pattern="[0-9]{1,2}:[0-9]{2}"
                        @change=${e=>u({clock:e.target.value})}
                      ></ha-textfield>`:C}
                <div class="hint">${A(`tou.arrive_model_note`,t)}</div>
              `:x`
                <div class="end-grid">
                  <ha-select
                    .label=${A(`tou.override_until_label`,t)}
                    .value=${r.until}
                    .options=${Si.map(e=>({value:e,label:A(`tou.override_until.${e}`,t)}))}
                    @selected=${e=>{let t=Gn(e);t!==null&&u({until:t})}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  ></ha-select>
                  ${r.until===`minutes`?x`<ha-textfield
                          type="number"
                          .value=${String(r.minutes??60)}
                          .label=${A(`tou.override_minutes`,t)}
                          min="5"
                          max="720"
                          step="5"
                          @change=${e=>{let t=parseInt(e.target.value,10);isNaN(t)||u({minutes:t})}}
                        ></ha-textfield>`:r.until===`clock`?x`<ha-textfield
                            .value=${r.clock??``}
                            .label=${A(`tou.override_clock`,t)}
                            pattern="[0-9]{1,2}:[0-9]{2}"
                            @change=${e=>u({clock:e.target.value})}
                          ></ha-textfield>`:C}
                </div>
              `}

        <div>
          <div class="hint">${A(`tou.override_days`,t)}</div>
          <div class="day-row">
            ${wi.map(e=>x`<label class="day-chip" title=${A(`tou.day.${e.key}`,t)}>
                  <input
                    type="checkbox"
                    .checked=${(r.days??[]).includes(e.value)}
                    @change=${()=>u({days:(r.days??[]).includes(e.value)?(r.days??[]).filter(t=>t!==e.value):[...r.days??[],e.value]})}
                  />
                  <span>${e.abbr}</span>
                </label>`)}
          </div>
          <div class="hint">${A(`tou.override_days_hint`,t)}</div>
          <div class="between-row">
            <ha-textfield
              .value=${r.between?.from??``}
              .label=${A(`tou.override_between_from`,t)}
              pattern="[0-9]{1,2}:[0-9]{2}"
              @change=${e=>{let t=e.target.value,n=r.between?.to??``;u({between:t===``&&n===``?null:{from:t,to:n}})}}
            ></ha-textfield>
            <ha-textfield
              .value=${r.between?.to??``}
              .label=${A(`tou.override_between_to`,t)}
              pattern="[0-9]{1,2}:[0-9]{2}"
              @change=${e=>{let t=e.target.value,n=r.between?.from??``;u({between:n===``&&t===``?null:{from:n,to:t}})}}
            ></ha-textfield>
          </div>
          <div class="hint">${A(`tou.override_between_hint`,t)}</div>
        </div>

        <div class="row-foot">
          <label class="row-enabled">
            <input
              type="checkbox"
              .checked=${e.enabled}
              @change=${t=>this._updateRow(e.id,{enabled:t.target.checked})}
            />
            <span>${A(`tou.override_enabled`,t)}</span>
          </label>
          ${this._pending[e.id]||this._isDraft(e.id)?x`
                  <div class="foot-actions">
                    <div class="save-hint">${A(`tou.save_stage_hint`,t)}</div>
                    <ha-button @click=${()=>this._toggleExpanded(e.id)}>
                      ${A(`tou.save_button`,t)}
                    </ha-button>
                  </div>
                `:C}
        </div>
      </div>
    `}_renderChangeModeGrid(e,t,n,r){let i=t=>this._updateDef(e.id,t);return x`
      <div class="temp-grid">
        ${[`heat`,`cool`].map(e=>{let a=e===`heat`?t.heat:t.cool,o=typeof a==`string`?a:`keep`;return x`<ha-select
            .label=${r(e)}
            .value=${o}
            .options=${[{value:`keep`,label:A(`tou.side_unchanged`,n)},...Ci.map(e=>({value:e,label:A(`mode.${e}`,n)}))]}
            @selected=${t=>{let n=Gn(t);n!==null&&i({[e]:n===`keep`?null:n})}}
            @closed=${e=>e.stopPropagation()}
            fixedMenuPosition
          ></ha-select>`})}
      </div>
      <div class="hint">${A(`tou.change_mode_hint`,n)}</div>
    `}_isTimeArrive(e){return String(e.clock??``).trim()!==``}_renderArriveAnchors(e,t,n){let r=t=>this._updateDef(e.id,t),i=this._isTimeArrive(t),a=e=>{e!==i&&r(e?{until:`clock`,clock:t.clock||`07:00`}:{until:`tier_window`,clock:``})};return x`
      <div class="anchor-grid">
        <ha-select
          .label=${A(`tou.arrive_mode_label`,n)}
          .value=${i?`time`:`coast`}
          .options=${[{value:`coast`,label:A(`tou.arrive_mode.coast`,n)},{value:`time`,label:A(`tou.arrive_mode.time`,n)}]}
          @selected=${e=>{let t=Gn(e);t!==null&&a(t===`time`)}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
        <ha-select
          .label=${A(i?`tou.charge_during`:`tou.coast_through`,n)}
          .value=${t.tier===yi?``:t.tier}
          .options=${this._tierOptions(n)}
          @selected=${e=>{let t=Gn(e);t!==null&&r({tier:t})}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
      </div>
    `}_defOf(e){if(this._pending[e.id])return this._pending[e.id];if(e.definition)return e.definition;let t=this.rules.find(t=>t.id===e.rule_id);if(!t)return null;let n={...t};return delete n.id,n}_usageCount(e){return Object.values(this.allRooms).filter(t=>(t.tou_overrides??[]).some(t=>t.rule_id===e)).length}_isDraft(e){return this._drafts.some(t=>t.id===e)}_isSavedRow(e){return this.rows.some(t=>t.id===e)}_stagedDef(e){return this._pending[e.id]?this._pending[e.id]:this._isDraft(e.id)?e.definition??null:null}static _nameMissing(e){return e!==null&&!String(e.name??``).trim()}_tierOptions(e){return[...vi.map(t=>({value:t,label:A(`tou.tier.${t}`,e)})),...this.extraTiers.map(e=>({value:e.id,label:e.name||e.id}))]}_tierLabel(e,t){let n=this.extraTiers.find(t=>t.id===e);return n?n.name||n.id:A(`tou.tier.${e}`,t)}_moveRow(e,t){let n=[...this.rows],r=n.findIndex(t=>t.id===e),i=r+t;if(r<0||i<0||i>=n.length)return;let[a]=n.splice(r,1);n.splice(i,0,a),this._emitRows(n)}_toggleExpanded(e){if(this._expanded[e]){let t=this._allRows.find(t=>t.id===e);if(t&&!this._leaveRow(t))return;this._expanded={...this._expanded,[e]:!1}}else this._expanded={...this._expanded,[e]:!0}}_leaveRow(e){if(!_i._nameMissing(this._stagedDef(e)))return this._saveRow(e),!0;let t=A(this._isDraft(e.id)?`tou.discard_new_rule`:`tou.discard_unnamed`,this.hass.language);return confirm(t)?(this._discardRow(e.id),!0):!1}_saveRow(e){let t=this._pending[e.id];if(this._isDraft(e.id)){let n=this._drafts.find(t=>t.id===e.id);if(!n)return;this._dropPending(e.id),this._drafts=this._drafts.filter(t=>t.id!==e.id),this._emitRows([...this.rows,{...n,definition:t??n.definition}])}else t&&(this._dropPending(e.id),this._emitRows(this.rows.map(n=>n.id===e.id?{...n,definition:t}:n)))}_discardRow(e){this._dropPending(e),this._isDraft(e)?this._drafts=this._drafts.filter(t=>t.id!==e):this._emitRows(this.rows.map(t=>{if(t.id!==e)return t;let n={...t};return delete n.definition,n}))}_dropPending(e){if(this._pending[e]){let t={...this._pending};delete t[e],this._pending=t}}flushPending(){let e=this.hass.language;for(let t of this._allRows){let n=this._pending[t.id]??(this._isDraft(t.id)?t.definition:null);if(n&&_i._nameMissing(n)){let n=A(this._isDraft(t.id)?`tou.discard_new_rule`:`tou.discard_unnamed`,e);if(!confirm(n))return!1}}if(Object.keys(this._pending).length===0&&this._drafts.length===0)return!0;let t=[];for(let e of this._drafts){let n=this._pending[e.id]??e.definition;n&&String(n.name??``).trim()&&t.push({...e,definition:n})}let n=this.rows.map(e=>{let t=this._pending[e.id];if(t&&!String(t.name??``).trim()){let t={...e};return delete t.definition,t}return t?{...e,definition:t}:e});return this._drafts=[],this._pending={},this._emitRows([...n,...t]),!0}_updateRow(e,t){let n=this._allRows.find(t=>t.id===e);if(n&&_i._nameMissing(this._stagedDef(n))){this._leaveRow(n);return}let r=this._pending[e];this._isDraft(e)?(r&&this._dropPending(e),this._drafts=this._drafts.map(n=>n.id===e?{...n,...t,definition:r?{...n.definition,...r}:n.definition}:n)):(r&&this._dropPending(e),this._emitRows(this.rows.map(n=>{if(n.id!==e)return n;let i={...n,...t};return r&&(i.definition=r),i})))}_updateDef(e,t){let n=this._allRows.find(t=>t.id===e);if(!n)return;let r=this._defOf(n);r&&(this._pending={...this._pending,[e]:{...r,...t}})}_onNameChosen(e,t){let n=t.trim();if(!n)return;let r=this._defOf(e);if(r&&n!==r.name){if(!this._pending[e.id]){let t=this.rules.find(e=>e.name===n);if(t&&t.id!==e.rule_id){if(this._isDraft(e.id)){this._drafts=this._drafts.filter(t=>t.id!==e.id),this._emitRows([...this.rows,{id:e.id,rule_id:t.id,enabled:e.enabled}]);return}this._emitRows(this.rows.map(n=>n.id===e.id?{id:n.id,rule_id:t.id,enabled:n.enabled}:n));return}}this._updateDef(e.id,{name:n})}}_renderNameField(e,t,n){return customElements.get(`ha-combo-box`)?x`
        <ha-combo-box
          .label=${A(`tou.override_name`,n)}
          .value=${t.name}
          .items=${this.rules.map(e=>e.name)}
          allow-custom-value
          @value-changed=${t=>this._onNameChosen(e,String(t.detail?.value??``))}
        ></ha-combo-box>
      `:x`
      <ha-textfield
        .value=${t.name}
        .label=${A(`tou.override_name`,n)}
        @change=${t=>this._updateDef(e.id,{name:t.target.value})}
      ></ha-textfield>
    `}_removeRowById(e){let t={...this._expanded};delete t[e],this._expanded=t,this._dropPending(e),this._isDraft(e)?this._drafts=this._drafts.filter(t=>t.id!==e):this._emitRows(this.rows.filter(t=>t.id!==e))}_addFromRule(e){let t=ki();this._expanded={...this._expanded,[t]:!0},this._emitRows([...this.rows,{id:t,rule_id:e,enabled:!0}])}_addNewRule(){let e=ki(),t=ki(),n={name:``,tier:`peak`,edge:`start`,action:`set`,heat:18,cool:null,until:`tier_window`,minutes:60,clock:``,days:[],between:null};this._expanded={...this._expanded,[t]:!0},this._drafts=[...this._drafts,{id:t,rule_id:e,enabled:!0,definition:n}],this.requestUpdate()}_emitRows(e){this._emit(`tou_overrides`,gi(e))}_emit(e,t){this.dispatchEvent(new CustomEvent(`tou-setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}_roomTarget(e,t){let n=this.allRooms?.[this.areaId];if(!n)return null;let r=t===`comfort`?e===`heat`?n.comfort_heat:n.comfort_cool:e===`heat`?n.eco_heat:n.eco_cool;return typeof r==`number`?r:null}_summarize(e,t){let n=e.tier===yi?A(`tou.tier_any`,t):this._tierLabel(e.tier,t),r=A(`tou.override_edge.${e.edge===`end`?`end`:`start`}`,t),i=e.action===`raise`||e.action===`lower`,a=e.action===`change_mode`,o=[];for(let n of[`heat`,`cool`]){let r=e[n];if(r==null)continue;let s=a?A(`mode.${r}`,t):i?`${I(r,this.hass)}${P(this.hass)}`:typeof r==`string`?A(`tou.value_${r}`,t):`${F(r,this.hass)}${P(this.hass)}`;o.push(`${A(`tou.override_side.${n}`,t)} ${s}`)}let s=A(`tou.override_action.${e.action}`,t),c;return c=e.action===`arrive`?this._isTimeArrive(e)?`${A(`tou.override_arrive_by`,t)} ${e.clock}`:A(`tou.arrive_coast_end`,t):e.until===`minutes`?`${A(`tou.override_until.minutes_short`,t)} ${e.minutes??0}`:e.until===`clock`?`${A(`tou.override_until.clock_short`,t)} ${e.clock||`--:--`}`:A(`tou.override_until.tier_window`,t),`${(e.action===`arrive`?[n,s]:[n,r,s]).join(` · `)} · ${o.join(` / `)} · ${c}`}};R([D({attribute:!1})],Ai.prototype,`hass`,void 0),R([D({type:Boolean})],Ai.prototype,`editing`,void 0),R([D({type:Boolean})],Ai.prototype,`scheduleEnabled`,void 0),R([D({type:Array})],Ai.prototype,`rows`,void 0),R([D({type:Array})],Ai.prototype,`rules`,void 0),R([D({type:Array})],Ai.prototype,`extraTiers`,void 0),R([D({type:Object})],Ai.prototype,`allRooms`,void 0),R([D({type:String})],Ai.prototype,`areaId`,void 0),R([O()],Ai.prototype,`_expanded`,void 0),R([O()],Ai.prototype,`_pending`,void 0),R([O()],Ai.prototype,`_drafts`,void 0),Ai=_i=R([E(`rs-tou-rules`)],Ai);var ji={underfloor:2,radiator:1,"":0};function Mi(e){let t=``;for(let n of e){if(n.type!==`trv`)continue;let e=n.heating_system_type??``;(ji[e]??0)>(ji[t]??0)&&(t=e)}return t}function Ni(e,t){let n=(e,n)=>{let r=t.states[e]?.attributes?.hvac_modes;return!Array.isArray(r)||r.some(e=>n.includes(e))},r=e.filter(e=>e.type===`trv`),i=e.filter(e=>e.type===`ac`);return{heat:r.length>0||i.some(e=>n(e.entity_id,[`heat`,`heat_cool`,`auto`])),cool:i.some(e=>n(e.entity_id,[`cool`,`heat_cool`,`auto`])),mixed:r.length>0&&i.length>0,fan:i.some(e=>n(e.entity_id,[`fan_only`])),dry:i.some(e=>n(e.entity_id,[`dry`])),auto:i.some(e=>n(e.entity_id,[`auto`]))}}function Pi(e,t,n){if(t.length===0||e===`auto`)return!0;switch(e){case`heat_only`:return n.heat;case`cool_only`:return n.cool;case`off`:return!0;case`fan_only`:return n.fan;case`dry`:return n.dry;case`device_auto`:return n.auto;default:return!1}}function Fi(e,t,n){let r=n??{entity_id:`climate.thermalaccountant_fan_mode`,state:``,attributes:{}};return e.formatEntityAttributeValue?.(r,`fan_mode`,t)||t}T();var Ii=l`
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
`;function Li(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e instanceof HTMLElement?e:null}function Ri(e){return e.tabIndex<0||e.disabled?!1:typeof e.checkVisibility==`function`?e.checkVisibility({visibilityProperty:!0}):e.getClientRects().length>0}function zi(e,t){if(e instanceof HTMLElement&&(e.hidden||e.inert))return;e instanceof HTMLElement&&Ri(e)&&t.push(e);let n;if(e instanceof HTMLSlotElement){let t=e.assignedElements({flatten:!0});n=t.length?t:[...e.children]}else n=[...(e.shadowRoot??e).children];for(let e of n)zi(e,t)}function Bi(e){let t=[];for(let n of[...(e.shadowRoot??e).children])zi(n,t);return t}T(),k(),z();var Vi=[],Hi=class extends w{constructor(...e){super(...e),this.open=!1,this.heading=``,this.icon=``,this.hasInfo=!1,this.sheet=!1,this.compact=!1,this.error=``,this._infoExpanded=!1,this._opener=null,this._onKeyDown=e=>{e.key===`Escape`&&this.open&&Vi[Vi.length-1]===this&&(e.stopPropagation(),this._close())}}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this._onKeyDown)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this._onKeyDown),this._unstack(),this._restoreFocus()}willUpdate(e){e.has(`open`)&&this.open&&!this._opener&&(this._opener=Li())}updated(e){e.has(`open`)&&(this.open?(Vi.includes(this)||Vi.push(this),this._focusClose()):(this._unstack(),this._restoreFocus()))}_unstack(){let e=Vi.indexOf(this);e>=0&&Vi.splice(e,1)}async _focusClose(){let e=this.renderRoot.querySelector(`.close-btn`);e&&(await e.updateComplete,e.focusQuietly())}_restoreFocus(){let e=this._opener;this._opener=null,e?.isConnected&&e.focus()}_wrap(e){let t=this.renderRoot.querySelector(`.dialog`);if(!t)return;let n=Bi(t),r=e?n[0]:n[n.length-1];r?r.focus():this._focusClose()}static{this.styles=[L,En,l`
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
    `]}render(){if(!this.open)return C;let e=_t();return x`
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
            ${this.icon?x`<ha-icon class="dialog-icon" icon=${this.icon}></ha-icon>`:C}
            <h3 class="dialog-title" id="title">${this.heading}</h3>
            ${this.hasInfo?x`<rs-icon-button
                    class="info-btn ${this._infoExpanded?`active`:``}"
                    size="sm"
                    icon="mdi:information-outline"
                    .label=${A(`common.help`,e)}
                    .pressed=${this._infoExpanded}
                    @click=${this._toggleInfo}
                  ></rs-icon-button>`:C}
            <rs-icon-button
              class="close-btn"
              size="sm"
              icon="mdi:close"
              .label=${A(`common.close`,e)}
              @click=${this._close}
            ></rs-icon-button>
          </div>
          <div class="dialog-body">
            ${this.error?x`<p class="rs-alert" role="alert">${this.error}</p>`:C}
            ${this.hasInfo&&this._infoExpanded?x`<div class="info-panel"><slot name="info"></slot></div>`:C}
            <slot></slot>
          </div>
        </div>
        <span class="guard" tabindex="0" @focus=${()=>this._wrap(!0)}></span>
      </div>
    `}_holds(e){let t=e;for(;t;){if(t===this)return!0;t=t.assignedSlot??t.parentNode??(t instanceof ShadowRoot?t.host:null)}return!1}_onBackdropClick(e){e.target===e.currentTarget&&this._close()}_toggleInfo(){this._infoExpanded=!this._infoExpanded}_close(){this._infoExpanded=!1;let e=Li();e&&this._holds(e)&&e.blur(),this.dispatchEvent(new CustomEvent(`rs-dialog-closed`,{bubbles:!0,composed:!0}))}};R([D({type:Boolean,reflect:!0})],Hi.prototype,`open`,void 0),R([D({type:String})],Hi.prototype,`heading`,void 0),R([D({type:String})],Hi.prototype,`icon`,void 0),R([D({type:Boolean})],Hi.prototype,`hasInfo`,void 0),R([D({type:Boolean,reflect:!0})],Hi.prototype,`sheet`,void 0),R([D({type:Boolean,reflect:!0})],Hi.prototype,`compact`,void 0),R([D({type:String})],Hi.prototype,`error`,void 0),R([O()],Hi.prototype,`_infoExpanded`,void 0),Hi=R([E(`rs-edit-dialog`)],Hi),T(),k(),z();var Ui=class extends w{constructor(...e){super(...e),this.open=!1,this.heading=``,this.icon=`mdi:alert-outline`,this.message=``,this.confirmLabel=``,this.destructive=!0,this.busy=!1,this.error=``}static{this.styles=[L,l`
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
    `]}render(){if(!this.open)return C;let e=_t();return x`<rs-edit-dialog
      open
      compact
      sheet
      .icon=${this.icon}
      .heading=${this.heading}
      .error=${this.error}
      @rs-dialog-closed=${this._onClosed}
    >
      ${this.message?x`<p>${this.message}</p>`:C}
      <slot></slot>
      <div class="actions">
        <slot name="extra"></slot>
        <span class="grow"></span>
        <span class="buttons">
          <ha-button appearance="plain" ?disabled=${this.busy} @click=${this._cancel}
            >${A(`detail.cancel`,e)}</ha-button
          >
          <ha-button
            variant=${this.destructive?`danger`:`brand`}
            .loading=${this.busy}
            @click=${this._confirm}
            >${this.confirmLabel}</ha-button
          >
        </span>
      </div>
    </rs-edit-dialog>`}_onClosed(e){e.stopPropagation(),this._cancel()}_cancel(){this.busy||this.dispatchEvent(new CustomEvent(`cancel`))}_confirm(){this.busy||this.dispatchEvent(new CustomEvent(`confirm`))}};R([D({type:Boolean})],Ui.prototype,`open`,void 0),R([D({type:String})],Ui.prototype,`heading`,void 0),R([D({type:String})],Ui.prototype,`icon`,void 0),R([D({type:String})],Ui.prototype,`message`,void 0),R([D({type:String})],Ui.prototype,`confirmLabel`,void 0),R([D({type:Boolean})],Ui.prototype,`destructive`,void 0),R([D({type:Boolean})],Ui.prototype,`busy`,void 0),R([D({type:String})],Ui.prototype,`error`,void 0),Ui=R([E(`rs-confirm-dialog`)],Ui),T(),k(),z();var Wi=class extends w{constructor(...e){super(...e),this.kind=`number`,this.label=``,this.info=``,this.hint=``,this.suffix=``,this.value=null,this.disabled=!1,this.allowEmpty=!1}static{this.styles=[L,$n,l`
      :host {
        display: block;
        min-width: 0;
      }

      ha-textfield {
        width: 100%;
      }
    `]}get _isTemp(){return this.kind!==`number`&&!!this.hass}_toShown(e){return this._isTemp?this.kind===`temperature`?F(e,this.hass):I(e,this.hass):e}_fromShown(e){return this._isTemp?this.kind===`temperature`?$t(e,this.hass):en(e,this.hass):e}get _step(){return this.step===void 0?this._isTemp?Zt(this.hass)?1:.5:1:this.step}get _bounds(){let e=this._step,t=this.min===void 0?-1/0:this._toShown(this.min),n=this.max===void 0?1/0:this._toShown(this.max);return{min:Number.isFinite(t)?Math.ceil(t/e-1e-9)*e:t,max:Number.isFinite(n)?Math.floor(n/e+1e-9)*e:n}}_decimals(){let e=String(this._step);return e.includes(`.`)?e.split(`.`)[1].length:0}_format(e){return new Intl.NumberFormat(j,{maximumFractionDigits:this._isTemp?Math.max(1,this._decimals()):6,useGrouping:!1}).format(e)}_shownText(){return this.value===null||this.value===void 0||Number.isNaN(this.value)?``:this._format(this._toShown(this.value))}updated(e){e.has(`value`)&&this._field&&this._field.value!==this._shownText()&&(this._field.value=this._shownText())}render(){let{min:e}=this._bounds,t=this.suffix||(this._isTemp?P(this.hass):``);return x`<rs-field .info=${this.info} .hint=${this.hint}>
      <ha-textfield
        type="text"
        .inputMode=${e>=0?Number.isInteger(this._step)?`numeric`:`decimal`:`text`}
        .label=${this.label}
        .suffix=${t}
        .value=${this._shownText()}
        .disabled=${this.disabled}
        @change=${this._onChange}
      ></ha-textfield>
    </rs-field>`}_onChange(e){e.stopPropagation();let t=e.target;if(this.allowEmpty&&String(t.value).trim()===``){t.value=``,this.value!=null&&this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:null}}));return}let n=parseFloat(String(t.value).replace(/\s/g,``).replace(`−`,`-`).replace(`,`,`.`));if(!Number.isFinite(n)){t.value=this._shownText();return}let r=this._step,{min:i,max:a}=this._bounds,o=Number((Math.round(n/r)*r).toFixed(this._decimals())),s=Math.min(a,Math.max(i,o));t.value=this._format(s);let c=this._fromShown(s),l=this.value??NaN;Math.abs(c-l)<1e-6||this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:c}}))}};R([D({attribute:!1})],Wi.prototype,`hass`,void 0),R([D({type:String})],Wi.prototype,`kind`,void 0),R([D({type:String})],Wi.prototype,`label`,void 0),R([D({type:String})],Wi.prototype,`info`,void 0),R([D({type:String})],Wi.prototype,`hint`,void 0),R([D({type:String})],Wi.prototype,`suffix`,void 0),R([D({type:Number})],Wi.prototype,`value`,void 0),R([D({type:Number})],Wi.prototype,`min`,void 0),R([D({type:Number})],Wi.prototype,`max`,void 0),R([D({type:Number})],Wi.prototype,`step`,void 0),R([D({type:Boolean})],Wi.prototype,`disabled`,void 0),R([D({type:Boolean,attribute:`allow-empty`})],Wi.prototype,`allowEmpty`,void 0),R([ot(`ha-textfield`)],Wi.prototype,`_field`,void 0),Wi=R([E(`rs-number-field`)],Wi),T(),k(),z();var Gi=2,Ki=`__inherit__`,qi=e=>e===Ki?``:e??``,Ji=[`seer`,`seer2`,`btu_heating`,`btu_cooling`,`low_temp_btu`,`low_temp_point_c`,`min_operating_temp_c`,`inverter_type`,`fuel_type`,`electric_type`,`afue_pct`,`burner_stages`,`heat_fuel`,`heat_fuel_aux`,`cool_fuel`,`cool_eta_pct`,`heat_active`,`heat_aux_active`,`cool_active`],Yi=600,Xi=`\0list`,U=class extends w{constructor(...e){super(...e),this.devices=[],this.compressorGroups=[],this.selectedTempSensor=``,this.valveProtectionExclude=new Set,this.valveProtectionEnabled=!1,this.coilDryEnabledGlobal=!1,this.coilDryMinutesGlobal=20,this.coilDryModeGlobal=`fan_only`,this.coilDryFanModeGlobal=`low`,this.editing=!1,this.focusEntity=``,this._showBoostHint=!1,this._selectedThermostats=new Set,this._selectedCoolingDevices=new Set,this._heatingSystemType=``,this._selectedForEdit=``,this._detailOpen=!1,this._narrow=!1,this._confirmRemove=``,this._returnFocus=``,this._focusAdded=``,this._onBack=()=>{this._returnFocus=this._selectedForEdit,this._confirmRemove=``,this._detailOpen=!1},this._entityFilter=e=>{let t=e.entity_id;return t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`)||this.devices.some(e=>e.entity_id===t)?!1:t.startsWith(`climate.`)}}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0,n=t>0&&t<Yi;n!==this._narrow&&(this._narrow=n)}),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._resize?.disconnect()}willUpdate(e){if(e.has(`devices`)){this._selectedThermostats=new Set(this.devices.filter(e=>e.type===`trv`).map(e=>e.entity_id)),this._selectedCoolingDevices=new Set(this.devices.filter(e=>e.type===`ac`).map(e=>e.entity_id)),this._heatingSystemType=Mi(this.devices);let e=new Set(this.devices.map(e=>e.entity_id));this._selectedForEdit&&!e.has(this._selectedForEdit)&&(this._selectedForEdit=``,this._detailOpen=!1),!this._selectedForEdit&&this.devices.length>0&&(this._selectedForEdit=this._orderedDevices()[0].entity_id)}e.has(`focusEntity`)&&this.devices.some(e=>e.entity_id===this.focusEntity)&&(this._selectedForEdit=this.focusEntity,this._detailOpen=!0)}updated(e){if(!this.editing)return;let t=this.renderRoot;if(this._returnFocus===Xi)e.has(`devices`)&&(this._returnFocus=``,this._focusWhenReady(`.list rs-list-row, .list ha-entity-picker`));else if(this._focusAdded&&e.has(`devices`)){let e=this._focusAdded;this._focusAdded=``,this._focusWhenReady(this._narrow?`.back`:`rs-list-row[data-eid="${CSS.escape(e)}"]`)}else if(this._narrow&&e.get(`_detailOpen`)!==void 0){if(this._detailOpen)t.querySelector(`.back`)?.focus();else if(this._returnFocus){let e=`rs-list-row[data-eid="${CSS.escape(this._returnFocus)}"]`;this._returnFocus=``,this._focusWhenReady(e)}}}async _focusWhenReady(e){let t=this.renderRoot.querySelector(e);await t?.updateComplete,t?.focus()}static{this.styles=[L,$n,Ii,l`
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
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=[...this.devices.filter(e=>e.type===`trv`),...this.devices.filter(e=>e.type!==`trv`)];return x`
      ${t.map(e=>this._renderViewRow(e))}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`detail.devices.add`,e)}
        .secondary=${t.length?``:A(`detail.devices.none_hint`,e)}
        ?wrap=${!t.length}
        @row-click=${e=>this._fireEdit(e)}
      ></rs-list-row>
    `}_deviceSummary(e){let t=this.hass.language,n=[A(e.type===`trv`?`card.thermostat`:`card.ac`,t)];e.type===`trv`&&this._heatingSystemType&&n.push(this._heatingSystemType===`radiator`?A(`devices.system_type_radiator`,t):this._heatingSystemType===`underfloor`?A(`devices.system_type_underfloor`,t):this._heatingSystemType),e.idle_action===`fan_only`?n.push(A(`devices.idle_action_fan_only`,t)+(e.idle_fan_mode?` (${e.idle_fan_mode})`:``)):e.idle_action===`low`?n.push(A(`devices.idle_action_low`,t)):e.idle_action===`setback`&&n.push(A(`devices.idle_action_setback`,t));let r=e.type===`trv`&&!!e.valve_opening_entity&&!!e.valve_closing_entity;return e.setpoint_mode===`direct`&&this.selectedTempSensor&&!r&&n.push(A(`devices.setpoint_mode_direct`,t)),r&&this.selectedTempSensor&&n.push(A(`devices.valve_direct_badge`,t)),this.valveProtectionEnabled&&this.valveProtectionExclude.has(e.entity_id)&&n.push(A(`devices.valve_protection_excluded`,t)),n.join(` · `)}_renderViewRow(e){let t=this.hass.language,n=e.entity_id,r=this.hass.states[n],i=r?.attributes?.friendly_name||n,a=r?.attributes??{},o=a.hvac_action,s=!r||r.state===`unavailable`,c=``,l=``;s?c=A(`detail.devices.unavailable`,t):o===`heating`||o===`preheating`?(c=A(`card.state.heating`,t),l=`var(--rs-heat)`):o===`cooling`?(c=A(`card.state.cooling`,t),l=`var(--rs-cool)`):r.state===`off`&&(c=A(`card.state.off`,t));let u=a.current_temperature,d=typeof u==`number`?`${M(u,1)}\u00a0${P(this.hass)}`:``,f=[c,d].filter(Boolean).join(` · `);return x`<rs-list-row
      clickable
      chevron
      .icon=${e.type===`trv`?`mdi:thermostat`:`mdi:air-conditioner`}
      .iconColor=${l}
      icon-label=${A(`detail.more_info`,t)}
      .heading=${i}
      .secondary=${this._deviceSummary(e)}
      .value=${f}
      @row-click=${e=>this._fireEdit(e,n)}
      @icon-click=${()=>Kn(this,n)}
    ></rs-list-row>`}_fireEdit(e,t){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{detail:{entityId:t},bubbles:!0,composed:!0}))}_orderedDevices(){return[...this.devices.filter(e=>e.type===`trv`),...this.devices.filter(e=>e.type!==`trv`)]}_name(e){return this.hass.states[e]?.attributes?.friendly_name||e}_liveStatus(e,t){let n=this.hass.language,r=this.hass.states[e];if(!r||r.state===`unavailable`)return{text:A(`detail.devices.unavailable`,n),color:``,temp:``};let i=r.attributes?.hvac_action,a=``,o=``;i===`heating`||i===`preheating`?(a=A(`card.state.heating`,n),o=`var(--rs-heat)`):i===`cooling`?(a=A(`card.state.cooling`,n),o=`var(--rs-cool)`):r.state===`off`?a=A(`card.state.off`,n):t&&(a=A(`detail.devices.mode`,n,{mode:this.hass.formatEntityState?.(r)??r.state}));let s=r.attributes?.current_temperature,c=typeof s==`number`?`${M(s,1)}\u00a0${P(this.hass)}`:``;return{text:a,color:o,temp:c}}_areaClimateIds(){return Nt(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>e.startsWith(`climate.`)&&!e.startsWith(`climate.thermalaccountant_`))}_renderEditMode(){let e=this.devices.find(e=>e.entity_id===this._selectedForEdit);return this._narrow?this._detailOpen&&e?x`<button type="button" class="back" @click=${this._onBack}>
            <ha-icon icon="mdi:arrow-left" aria-hidden="true"></ha-icon>
            ${A(`detail.devices.back`,this.hass.language)}
          </button>
          <div class="detail flat">${this._renderDeviceDetail(e)}</div>`:x`${this._renderList()} ${this._renderRoomSection()}`:x`
      <div class="md ${e?``:`single`}">
        ${this._renderList()}
        ${e?x`<div class="detail box">${this._renderDeviceDetail(e)}</div>`:C}
      </div>
      ${this._renderRoomSection()}
    `}_renderList(){let e=this.hass.language,t=new Set(this.devices.map(e=>e.entity_id)),n=this._areaClimateIds().filter(e=>!t.has(e));return x`<div class="list">
      ${this.devices.length?x`<h4 class="group-title">${A(`detail.devices.in_room`,e)}</h4>
              ${this._orderedDevices().map(e=>this._renderListRow(e))}`:C}
      ${n.length?x`<h4 class="group-title">${A(`detail.devices.in_area`,e)}</h4>
              ${n.map(e=>this._renderSuggestion(e))}`:C}
      ${!this.devices.length&&!n.length?x`<p class="note">${A(`devices.no_climate`,e)}</p>`:C}
      <ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${[`climate`]}
        .entityFilter=${this._entityFilter}
        .value=${``}
        .label=${A(`detail.devices.add`,e)}
        @value-changed=${this._onEntityPicked}
      ></ha-entity-picker>
    </div>`}_renderListRow(e){let t=this.hass.language,n=e.entity_id,r=this._liveStatus(n,!1),i=!this._areaClimateIds().includes(n),a=[A(e.type===`trv`?`devices.type_thermostat`:`devices.type_ac`,t),r.text,i?A(`devices.other_area`,t):``].filter(Boolean);return x`<rs-list-row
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
    ></rs-list-row>`}_renderSuggestion(e){let t=this.hass.language;return x`<rs-list-row
      clickable
      plain-icon
      icon="mdi:plus"
      .heading=${this._name(e)}
      .secondary=${A(`detail.devices.add_suggestion`,t)}
      .value=${this._liveStatus(e,!1).temp}
      @row-click=${()=>this._addDevice(e)}
    ></rs-list-row>`}_renderRoomSection(){if(this._selectedThermostats.size===0)return C;let e=this.hass.language;return x`<section class="room-section group">
      <h4 class="group-title">
        ${A(`devices.heating_system_type`,e)}
        <rs-info-icon .text=${A(`devices.heating_system_type_info`,e)}></rs-info-icon>
      </h4>
      <p class="note">${A(`devices.heating_system_type_scope`,e)}</p>
      <rs-segmented
        wrap
        .label=${A(`devices.heating_system_type`,e)}
        .options=${[{value:``,label:A(`devices.system_type_none`,e)},{value:`radiator`,label:A(`devices.system_type_radiator`,e)},{value:`underfloor`,label:A(`devices.system_type_underfloor`,e)}]}
        .value=${this._heatingSystemType}
        @value-changed=${e=>{e.stopPropagation(),this._onHeatingSystemTypeChange(e.detail.value)}}
      ></rs-segmented>
      ${this._showBoostHint?x`<p class="note">${A(`devices.heating_system_type_boost_hint`,e)}</p>`:C}
    </section>`}_choice(e,t,n,r,i){let a=i&&!t.some(e=>e.value===n)?[...t,i]:t;return x`<rs-segmented
      wrap
      .label=${e}
      .options=${a}
      .value=${n}
      @value-changed=${e=>{e.stopPropagation(),r(e.detail.value)}}
    ></rs-segmented>`}_renderDeviceDetail(e){let t=this.hass.language,n=e.entity_id,r=e.type===`trv`,i=this._liveStatus(n,!0),a=!this._areaClimateIds().includes(n),o=!!this.selectedTempSensor,s=r&&!!e.valve_opening_entity&&!!e.valve_closing_entity,c=this._showValveFields(e);return x`
      <rs-list-row
        class="detail-head"
        wrap
        single-line
        .icon=${r?`mdi:thermostat`:`mdi:air-conditioner`}
        .iconColor=${i.color}
        icon-label=${A(`detail.more_info`,t)}
        .heading=${this._name(n)}
        .secondary=${[n,a?A(`devices.other_area`,t):``].filter(Boolean).join(` · `)}
        .value=${[i.text,i.temp].filter(Boolean).join(` · `)}
        @icon-click=${()=>Kn(this,n)}
      ></rs-list-row>

      <div class="group">
        <h4 class="group-title">
          ${A(`devices.type_label`,t)}
          <rs-info-icon .text=${A(`devices.type_info`,t)}></rs-info-icon>
        </h4>
        ${this._choice(A(`devices.type_label`,t),[{value:`trv`,label:A(`devices.type_thermostat`,t),icon:`mdi:thermostat`},{value:`ac`,label:A(`devices.type_ac`,t),icon:`mdi:air-conditioner`}],e.type,e=>this._onDeviceTypeChange(n,e))}
        ${o?C:x`<p class="note">${A(`devices.managed_note`,t)}</p>`}
      </div>

      ${o&&!s?this._renderControlGroup(e):C}
      ${this._renderIdleGroup(e)}
      ${r&&(c||this.valveProtectionEnabled)?this._renderValveGroup(e):C}
      ${e.type===`ac`?this._renderCoilDryGroup(e):C}
      ${e.type===`ac`?this._renderSpecsGroup(e):C}
      <div class="group">${this._renderRemove(e)}</div>
    `}_renderControlGroup(e){let t=this.hass.language,n=e.entity_id;return x`<div class="group">
      <h4 class="group-title">
        ${A(`devices.setpoint_mode`,t)}
        <rs-info-icon .text=${A(`devices.setpoint_mode_info`,t)}></rs-info-icon>
      </h4>
      ${this._choice(A(`devices.setpoint_mode`,t),[{value:`proportional`,label:A(`devices.setpoint_mode_proportional`,t)},{value:`direct`,label:A(`devices.setpoint_mode_direct`,t)}],e.setpoint_mode??`proportional`,e=>this._onSetpointModeChange(n,e))}
      ${e.setpoint_mode===`direct`?x`<rs-number-field
              .hass=${this.hass}
              kind="temperature-delta"
              .label=${A(`devices.setpoint_offset`,t)}
              .info=${A(`devices.setpoint_offset_info`,t)}
              .value=${e.setpoint_offset??0}
              .min=${-5}
              .max=${5}
              @value-changed=${e=>this._onSetpointOffsetChange(n,e.detail.value)}
            ></rs-number-field>`:C}
    </div>`}_renderIdleGroup(e){let t=this.hass.language,n=e.entity_id,r=e.type===`trv`,i=this.hass.states[n],a=i?.attributes?.hvac_modes??[],o=i?.attributes?.fan_modes??[],s=e.idle_action??`off`,c=e=>({value:e,label:A(`devices.idle_action_${e}`,t)}),l=r?[c(`off`),c(`low`)]:[c(`off`),...a.includes(`fan_only`)?[c(`fan_only`)]:[],c(`setback`)];return x`<div class="group">
      <h4 class="group-title">
        ${A(`devices.idle_action`,t)}
        <rs-info-icon
          .text=${r?A(`devices.idle_info_trv`,t):A(`devices.idle_info_ac`,t,{delta:`${M(I(Gi,this.hass))}\u00a0${P(this.hass)}`})}
        ></rs-info-icon>
      </h4>
      ${this._choice(A(`devices.idle_action`,t),l,s,e=>this._onIdleActionChange(n,e),c(s))}
      ${!r&&s===`fan_only`?x`<rs-field .info=${A(`devices.idle_fan_mode_info`,t)}>
              <ha-select
                .label=${A(`devices.idle_fan_mode`,t)}
                .value=${e.idle_fan_mode===``?`__keep__`:e.idle_fan_mode??`low`}
                .options=${[{value:`__keep__`,label:A(`devices.idle_fan_mode_keep`,t)},...o.map(e=>({value:e,label:this._fanModeLabel(n,e)}))]}
                @selected=${e=>{let t=Gn(e);this._onIdleFanModeChange(n,t===`__keep__`?``:t)}}
                @closed=${e=>e.stopPropagation()}
                fixedMenuPosition
              >
                <ha-list-item value="__keep__"
                  >${A(`devices.idle_fan_mode_keep`,t)}</ha-list-item
                >
                ${o.map(e=>x`<ha-list-item value=${e}>${this._fanModeLabel(n,e)}</ha-list-item>`)}
              </ha-select>
            </rs-field>`:C}
      ${!r&&s===`setback`&&this.selectedTempSensor?x`<rs-list-row
              switch
              wrap
              .heading=${A(`devices.setback_auto_off`,t)}
              .checked=${e.setback_auto_off??!1}
              @toggle-changed=${e=>this._onSetbackAutoOffChange(n,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${A(`devices.setback_auto_off_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:C}
    </div>`}_showValveFields(e){return e.type!==`trv`||!this.selectedTempSensor?!1:!!e.valve_opening_entity&&!!e.valve_closing_entity||this._deviceNumberEntities(e.entity_id).length>0}_renderValveGroup(e){let t=this.hass.language,n=e.entity_id,r=this._deviceNumberEntities(n),i=!!e.valve_opening_entity&&!!e.valve_closing_entity,a=this._detectValvePair(r),o=e.valve_closing_mode===`idle_opening`,s=!!a&&!o&&(!e.valve_opening_entity||e.valve_opening_entity===a[0]&&e.valve_closing_entity===a[1]),c=this._showValveFields(e),l=(e,t,n)=>x`<ha-entity-picker
        .hass=${this.hass}
        .includeDomains=${[`number`]}
        .includeEntities=${r.length?r:void 0}
        .value=${e}
        .label=${t}
        @value-changed=${e=>n(e.detail.value)}
      ></ha-entity-picker>`;return x`<div class="group">
      <h4 class="group-title">${A(`devices.group_valve`,t)}</h4>
      ${c&&s?x`<rs-list-row
              switch
              wrap
              .heading=${A(`devices.valve_direct_control`,t)}
              .checked=${i}
              @toggle-changed=${e=>this._onValveToggle(n,e.detail?a:null)}
            >
              <rs-info-icon
                slot="end"
                .text=${A(`devices.valve_direct_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:C}
      ${c&&!s?x`<rs-field .info=${A(`devices.valve_opening_info`,t)}>
                ${l(e.valve_opening_entity??``,A(`devices.valve_opening_entity`,t),e=>this._onValveOpeningChange(n,e,r))}
              </rs-field>
              <rs-field
                .info=${A(o?`devices.valve_idle_opening_info`:`devices.valve_closing_info`,t)}
              >
                ${l(e.valve_closing_entity??``,A(o?`devices.valve_idle_opening_entity`:`devices.valve_closing_entity`,t),e=>this._onValveClosingChange(n,e))}
              </rs-field>
              <rs-field
                .label=${A(`devices.valve_closing_mode`,t)}
                .info=${A(`devices.valve_closing_mode_info`,t)}
              >
                ${this._choice(A(`devices.valve_closing_mode`,t),[{value:`closing_degree`,label:A(`devices.valve_closing_mode_closing_degree`,t)},{value:`idle_opening`,label:A(`devices.valve_closing_mode_idle_opening`,t)}],o?`idle_opening`:`closing_degree`,e=>this._onValveClosingModeChange(n,e))}
              </rs-field>`:C}
      ${this.valveProtectionEnabled?x`<rs-list-row
              switch
              wrap
              .heading=${A(`devices.valve_protection_exclude`,t)}
              .checked=${this.valveProtectionExclude.has(n)}
              @toggle-changed=${e=>this._onValveProtectionExcludeToggle(n,e.detail)}
            >
              <rs-info-icon
                slot="end"
                .text=${A(`devices.valve_protection_exclude_info`,t)}
              ></rs-info-icon>
            </rs-list-row>`:C}
    </div>`}_renderCoilDryGroup(e){let t=this.hass.language,n=e.entity_id,r=e.coil_dry??`inherit`,i=this.hass.states[n]?.attributes?.fan_modes??[],a=e=>A(e===`dry`?`devices.coil_dry_mode_dry`:`devices.coil_dry_mode_fan_only`,t),o=A(`devices.coil_dry_mode_inherit`,t,{value:a(this.coilDryModeGlobal)}),s=A(`devices.coil_dry_fan_mode_inherit`,t,{value:this._globalFanModeLabel(t,n)}),c=(e.coil_dry_minutes??0)>0,l=r===`on`||r===`inherit`&&this.coilDryEnabledGlobal;return x`<div class="group">
      <h4 class="group-title">
        ${A(`devices.group_coil_dry`,t)}
        <rs-info-icon .text=${A(`devices.coil_dry_info`,t)}></rs-info-icon>
      </h4>
      ${this._choice(A(`devices.group_coil_dry`,t),[{value:`inherit`,label:A(this.coilDryEnabledGlobal?`devices.coil_dry_inherit_on`:`devices.coil_dry_inherit_off`,t)},{value:`on`,label:A(`devices.coil_dry_on`,t)},{value:`off`,label:A(`devices.coil_dry_off`,t)}],r,e=>this._onCoilDryChange(n,e))}
      ${r===`inherit`&&!this.coilDryEnabledGlobal?x`<p class="note">${A(`devices.coil_dry_global_off_hint`,t)}</p>`:C}
      ${l?x`<rs-field
                .label=${A(`devices.coil_dry_minutes`,t)}
                .info=${A(`devices.coil_dry_minutes_info`,t)}
              >
                ${this._choice(A(`devices.coil_dry_minutes`,t),[{value:Ki,label:A(`devices.coil_dry_mode_inherit`,t,{value:Ot(this.coilDryMinutesGlobal,t)})},{value:`own`,label:A(`devices.coil_dry_minutes_own`,t)}],c?`own`:Ki,e=>this._onCoilDryMinutesChange(n,e===`own`?this.coilDryMinutesGlobal:0))}
              </rs-field>
              ${c?x`<rs-number-field
                      .label=${A(`devices.coil_dry_minutes_own`,t)}
                      suffix="min"
                      .min=${1}
                      .max=${60}
                      .value=${e.coil_dry_minutes??this.coilDryMinutesGlobal}
                      @value-changed=${e=>this._onCoilDryMinutesChange(n,e.detail.value)}
                    ></rs-number-field>`:C}
              <rs-field
                .label=${A(`devices.coil_dry_mode`,t)}
                .info=${A(`devices.coil_dry_mode_info`,t)}
              >
                ${this._choice(A(`devices.coil_dry_mode`,t),[{value:Ki,label:o},{value:`fan_only`,label:a(`fan_only`)},{value:`dry`,label:a(`dry`)}],e.coil_dry_mode||Ki,e=>this._onCoilDryModeChange(n,qi(e)))}
              </rs-field>
              ${e.coil_dry_mode===`dry`?x`<p class="note warn">
                      <ha-icon icon="mdi:alert-outline" aria-hidden="true"></ha-icon>
                      <span>${A(`coil_dry.mode_dry_warning`,t)}</span>
                    </p>`:C}
              <rs-field .info=${A(`devices.coil_dry_fan_mode_info`,t)}>
                <ha-select
                  .label=${A(`devices.coil_dry_fan_mode`,t)}
                  .value=${e.coil_dry_fan_mode||Ki}
                  .options=${[{value:Ki,label:s},{value:`__keep__`,label:A(`devices.coil_dry_fan_mode_keep`,t)},...i.map(e=>({value:e,label:this._fanModeLabel(n,e)}))]}
                  @selected=${e=>this._onCoilDryFanModeChange(n,qi(Gn(e)))}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                >
                  <ha-list-item value=${Ki}>${s}</ha-list-item>
                  <ha-list-item value="__keep__"
                    >${A(`devices.coil_dry_fan_mode_keep`,t)}</ha-list-item
                  >
                  ${i.map(e=>x`<ha-list-item value=${e}>${this._fanModeLabel(n,e)}</ha-list-item>`)}
                </ha-select>
              </rs-field>`:C}
    </div>`}_renderSpecsGroup(e){let t=this.hass.language,n=e.entity_id,r=e=>e===`gas`||e===`oil`||e===`propane`,i=this._compressorGroupFor(n),a=this._effectiveSpecs(e,i),o=a.fuel_type??``,s=a.electric_type??``,c=a.heat_fuel||(o===`dual_fuel`?`gas`:r(o)?o:s===`resistance`?`resistance`:o===`electric`||s===`heat_pump`?`heat_pump`:``),l=a.heat_fuel_aux||``,u=a.cool_fuel||(s===`resistance`?``:o===`dual_fuel`||o===`electric`||s===`heat_pump`?`heat_pump`:``),d=[{value:``,labelKey:`devices.fuel_unknown`},{value:`heat_pump`,labelKey:`devices.fuel_heat_pump`},{value:`resistance`,labelKey:`devices.fuel_resistance`},{value:`gas`,labelKey:`devices.fuel_gas`},{value:`oil`,labelKey:`devices.fuel_oil`},{value:`propane`,labelKey:`devices.fuel_propane`}],f=[{value:``,labelKey:`devices.fuel_unknown`},{value:`heat_pump`,labelKey:`devices.fuel_heat_pump_ac`}],p=(e,r,i,a,o,s,c)=>x`
      <rs-field .label=${A(a,t)}>
        ${this._choice(A(a,t),s.map(e=>({value:e.value,label:A(e.labelKey,t)})),o,t=>this._onFuelSlotChange(n,e,t))}
      </rs-field>
      ${o?x`<rs-list-row
              switch
              wrap
              .heading=${A(i,t)}
              .checked=${c}
              @toggle-changed=${e=>this._onSpecActiveChange(n,r,e.detail)}
            ></rs-list-row>`:C}
    `,m=(e,r,i,o,s,c)=>x`<rs-number-field
        allow-empty
        .hass=${this.hass}
        .label=${A(r,t)}
        suffix=${i}
        .step=${o}
        .min=${s}
        .max=${c}
        .value=${a[e]??null}
        @value-changed=${t=>this._onDeviceSpecChange(n,e,t.detail.value)}
      ></rs-number-field>`,h=(e,r)=>x`<rs-number-field
        allow-empty
        .hass=${this.hass}
        kind="temperature"
        .label=${A(r,t)}
        .min=${-40}
        .max=${40}
        .value=${a[e]??null}
        @value-changed=${t=>this._onDeviceSpecChange(n,e,t.detail.value)}
      ></rs-number-field>`,g=(e,r,i,a)=>x`<rs-field .label=${A(r,t)}>
        ${this._choice(A(r,t),i.map(e=>({value:e.value,label:A(e.labelKey,t)})),a,t=>this._onEnumSpecChange(n,e,t))}
      </rs-field>`,_=c===`heat_pump`||l===`heat_pump`,ee=u===`heat_pump`,v=_||ee,te=c===`heat_pump`,y=l===`heat_pump`,ne=r(c),re=!ne&&r(l),ie=te,ae=!te&&y,oe=!te&&!y&&ee,b=_||!!l,se=te&&b,ce=!te&&b&&!!l,le=()=>x`
      ${m(`afue_pct`,`devices.afue_pct`,`%`,.5,40,100)}
      ${g(`burner_stages`,`devices.burner_stages`,[{value:``,labelKey:`devices.burner_unknown`},{value:`single_stage`,labelKey:`devices.burner_single`},{value:`two_stage`,labelKey:`devices.burner_two`},{value:`modulating`,labelKey:`devices.burner_modulating`}],a.burner_stages??``)}
    `,ue=()=>x`
      ${m(`seer2`,`devices.seer2`,``,.1,1,40)}${m(`seer`,`devices.seer`,``,.1,1,40)}
    `,de=()=>g(`inverter_type`,`devices.inverter_type`,[{value:``,labelKey:`devices.inverter_type_unknown`},{value:`inverter`,labelKey:`devices.inverter_type_inverter`},{value:`fixed_speed`,labelKey:`devices.inverter_type_fixed_speed`},{value:`dual_stage`,labelKey:`devices.inverter_type_dual_stage`}],a.inverter_type??``),fe=()=>x`
      ${m(`btu_heating`,`devices.btu_heating`,`BTU/h`,500,1e3,2e5)}
      ${m(`low_temp_btu`,`devices.low_temp_btu`,`BTU/h`,500,1e3,2e5)}
      ${h(`low_temp_point_c`,`devices.low_temp_point`)}
    `;return x`<div class="group">
      <h4 class="group-title">${A(`devices.group_specs`,t)}</h4>
      <p class="note">${A(`devices.specs_hint`,t)}</p>
      ${v?x`
              <h5 class="specs-subhead">${A(`devices.specs_head_unit`,t)}</h5>
              ${m(`btu_head`,`devices.btu_head`,`BTU/h`,500,1e3,2e5)}
              <hr class="specs-separator" />
              <h5 class="specs-subhead">${A(`devices.specs_exterior_unit`,t)}</h5>
            `:C}
      ${i?x`<p class="note">
              ${A(`devices.shared_compressor_note`,t,{group:i.name||i.id})}
            </p>`:C}
      ${p(`heat_fuel`,`heat_active`,`devices.heat_active`,`devices.heat_fuel`,c,d,a.heat_active!==!1)}
      ${ne?le():C} ${ie?ue():C}
      ${te?fe():C}
      ${se?h(`min_operating_temp_c`,`devices.min_operating_temp`):C}
      ${ie?de():C}
      ${p(`heat_fuel_aux`,`heat_aux_active`,`devices.heat_aux_active`,`devices.heat_fuel_aux`,l,d,a.heat_aux_active!==!1)}
      ${re?le():C} ${ae?ue():C}
      ${ae?fe():C}
      ${ce?h(`min_operating_temp_c`,`devices.min_operating_temp`):C}
      ${ae?de():C}
      ${p(`cool_fuel`,`cool_active`,`devices.cool_active`,`devices.cool_fuel`,u,f,a.cool_active!==!1)}
      ${ee?m(`btu_cooling`,`devices.btu_cooling`,`BTU/h`,500,1e3,2e5):C}
      ${oe?ue():C} ${oe?de():C}
      ${r(u)?m(`cool_eta_pct`,`devices.cool_eta_pct`,`%`,1,1,200):C}
    </div>`}_compressorGroupFor(e){return this.compressorGroups.find(t=>t.members.includes(e))}_effectiveSpecs(e,t){if(!t)return e;let n={},r=t;for(let e of Ji){let t=r[e];t!=null&&t!==``&&(n[e]=t)}return{...e,...n}}_updateGroupSpec(e,t){let n={...e};t(n),this.dispatchEvent(new CustomEvent(`compressor-group-changed`,{detail:{compressorGroups:this.compressorGroups.map(t=>t.id===e.id?n:t)},bubbles:!0,composed:!0}))}_onFuelSlotChange(e,t,n){let r=t===`heat_fuel`?`heat_active`:t===`heat_fuel_aux`?`heat_aux_active`:`cool_active`,i=this._compressorGroupFor(e);i?this._updateGroupSpec(i,e=>{n===``?(delete e[t],delete e[r],delete e.fuel_type,delete e.electric_type):(e[t]=n,delete e.fuel_type,delete e.electric_type)}):this._fireDeviceChanged(this.devices.map(i=>{if(i.entity_id!==e)return i;let a={...i};return n===``?(delete a[t],delete a[r],delete a.fuel_type,delete a.electric_type):(a[t]=n,delete a.fuel_type,delete a.electric_type),a}))}_onSpecActiveChange(e,t,n){let r=this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return i[t]=n,i}))}_onEnumSpecChange(e,t,n){let r=this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{n===``?delete e[t]:e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return n===``?delete i[t]:i[t]=n,i}))}_onDeviceSpecChange(e,t,n){let r=t===`btu_head`?void 0:this._compressorGroupFor(e);r?this._updateGroupSpec(r,e=>{n==null||Number.isNaN(n)?delete e[t]:e[t]=n}):this._fireDeviceChanged(this.devices.map(r=>{if(r.entity_id!==e)return r;let i={...r};return n==null||Number.isNaN(n)?delete i[t]:i[t]=n,i}))}_fanModeLabel(e,t){return Fi(this.hass,t,this.hass.states[e])}_renderRemove(e){let t=this.hass.language,n=e.entity_id;return x`<rs-list-row
        class="remove"
        clickable
        variant="danger"
        icon="mdi:minus-circle-outline"
        .heading=${A(`detail.devices.remove`,t)}
        @row-click=${()=>{this._confirmRemove=n}}
      ></rs-list-row>
      <rs-confirm-dialog
        .open=${this._confirmRemove===n}
        icon="mdi:minus-circle-outline"
        .heading=${A(`detail.devices.remove`,t)}
        .message=${A(`detail.devices.remove_confirm`,t,{name:this._name(n)})}
        .confirmLabel=${A(`detail.devices.remove_action`,t)}
        @cancel=${()=>{this._confirmRemove=``}}
        @confirm=${()=>this._removeDevice(n)}
      ></rs-confirm-dialog>`}_openDetail(e){this._selectedForEdit=e,this._confirmRemove=``,this._detailOpen=!0}_detectClimateType(e){return(this.hass.states[e]?.attributes?.hvac_modes??[]).some(e=>[`cool`,`heat_cool`].includes(e))?`ac`:`thermostat`}_addDevice(e){if(this.devices.some(t=>t.entity_id===e))return;let t=this._detectClimateType(e)===`thermostat`?`trv`:`ac`;this._focusAdded=e,this._fireDeviceChanged([...this.devices,{entity_id:e,type:t,role:`auto`}]),this._selectedForEdit=e,this._confirmRemove=``,this._detailOpen=!0}_removeDevice(e){this._confirmRemove=``,this._returnFocus=Xi,this._fireDeviceChanged(this.devices.filter(t=>t.entity_id!==e))}_onDeviceTypeChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n,type:t};return t===`ac`&&r.idle_action===`low`&&(r.idle_action=`off`),t===`trv`&&r.coil_dry===`on`&&(r.coil_dry=`inherit`),t===`ac`&&(delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode),r});this._fireDeviceChanged(n)}_onValveProtectionExcludeToggle(e,t){this.dispatchEvent(new CustomEvent(`valve-protection-exclude-toggle`,{detail:{entityId:e,excluded:t},bubbles:!0,composed:!0}))}_onIdleActionChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n,idle_action:t};return t===`fan_only`&&!n.idle_fan_mode&&(r.idle_fan_mode=`low`),r});this._fireDeviceChanged(n)}_onSetbackAutoOffChange(e,t){let n=this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?r.setback_auto_off=!0:delete r.setback_auto_off,r});this._fireDeviceChanged(n)}_onIdleFanModeChange(e,t){let n=this.devices.map(n=>n.entity_id===e?{...n,idle_fan_mode:t}:n);this._fireDeviceChanged(n)}_onSetpointModeChange(e,t){let n=this.devices.map(n=>n.entity_id===e?{...n,setpoint_mode:t}:n);this._fireDeviceChanged(n)}_onSetpointOffsetChange(e,t){let n=Math.max(-5,Math.min(5,Math.round(t*100)/100));this._fireDeviceChanged(this.devices.map(t=>t.entity_id===e?{...t,setpoint_offset:n}:t))}_globalFanModeLabel(e,t){return this.coilDryFanModeGlobal===``?A(`devices.coil_dry_fan_mode_keep`,e):this._fanModeLabel(t,this.coilDryFanModeGlobal)}_onCoilDryChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry:t}:n))}_onCoilDryMinutesChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_minutes:t}:n))}_onCoilDryModeChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_mode:t}:n))}_onCoilDryFanModeChange(e,t){this._fireDeviceChanged(this.devices.map(n=>n.entity_id===e?{...n,coil_dry_fan_mode:t}:n))}_deviceNumberEntities(e){let t=this.hass.entities?.[e]?.device_id;if(!t)return[];let n=Object.values(this.hass.entities).filter(e=>e.device_id===t&&e.entity_id.startsWith(`number.`)).map(e=>e.entity_id),r=n.filter(e=>/valve|opening|closing|ventil|vanne/.test(e));return r.length?r:n}_detectValvePair(e){for(let t of e){if(!t.includes(`opening`))continue;let n=t.replace(/opening/g,`closing`);if(e.includes(n))return[t,n]}return null}_onValveToggle(e,t){this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode,t&&([r.valve_opening_entity,r.valve_closing_entity]=t),r}))}_onValveOpeningChange(e,t,n){let r=t.replace(/opening/g,`closing`),i=r!==t&&n.includes(r)?r:``;this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?(r.valve_opening_entity=t,!r.valve_closing_entity&&i&&(r.valve_closing_entity=i),r):(delete r.valve_opening_entity,delete r.valve_closing_entity,delete r.valve_closing_mode,r)}))}_onValveClosingChange(e,t){this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t?r.valve_closing_entity=t:delete r.valve_closing_entity,r}))}_onValveClosingModeChange(e,t){let n=this.devices.find(t=>t.entity_id===e)?.valve_closing_mode;(t===`closing_degree`||t===`idle_opening`)&&t!==(n??`closing_degree`)&&this._fireDeviceChanged(this.devices.map(n=>{if(n.entity_id!==e)return n;let r={...n};return t===`idle_opening`?r.valve_closing_mode=`idle_opening`:delete r.valve_closing_mode,r}))}_onHeatingSystemTypeChange(e){this._showBoostHint=!0;let t=this.devices.map(t=>t.type===`trv`?{...t,heating_system_type:e}:t);this._fireDeviceChanged(t)}_fireDeviceChanged(e){this.dispatchEvent(new CustomEvent(`device-changed`,{detail:{devices:e},bubbles:!0,composed:!0}))}_onEntityPicked(e){let t=e.detail?.value,n=e.target;n.value=``,t&&t.startsWith(`climate.`)&&this._addDevice(t)}};R([D({attribute:!1})],U.prototype,`hass`,void 0),R([D({attribute:!1})],U.prototype,`area`,void 0),R([D({attribute:!1})],U.prototype,`devices`,void 0),R([D({type:Array})],U.prototype,`compressorGroups`,void 0),R([D({type:String})],U.prototype,`selectedTempSensor`,void 0),R([D({attribute:!1})],U.prototype,`valveProtectionExclude`,void 0),R([D({type:Boolean})],U.prototype,`valveProtectionEnabled`,void 0),R([D({type:Boolean})],U.prototype,`coilDryEnabledGlobal`,void 0),R([D({type:Number})],U.prototype,`coilDryMinutesGlobal`,void 0),R([D({type:String})],U.prototype,`coilDryModeGlobal`,void 0),R([D({type:String})],U.prototype,`coilDryFanModeGlobal`,void 0),R([D({type:Boolean})],U.prototype,`editing`,void 0),R([D({type:String})],U.prototype,`focusEntity`,void 0),R([O()],U.prototype,`_showBoostHint`,void 0),R([O()],U.prototype,`_selectedThermostats`,void 0),R([O()],U.prototype,`_selectedCoolingDevices`,void 0),R([O()],U.prototype,`_heatingSystemType`,void 0),R([O()],U.prototype,`_selectedForEdit`,void 0),R([O()],U.prototype,`_detailOpen`,void 0),R([O()],U.prototype,`_narrow`,void 0),R([O()],U.prototype,`_confirmRemove`,void 0),U=R([E(`rs-device-section`)],U);var Zi=8e3;function Qi(e,t,n,r){e.dispatchEvent(new CustomEvent(`hass-notification`,{detail:{message:t,duration:Zi,...r?{action:{text:A(`common.undo`,n),action:r}}:{}},bubbles:!0,composed:!0}))}function $i(e,t=Date.now()){if(e==null||typeof e==`boolean`)return null;let n=null;if(typeof e==`number`&&Number.isFinite(e))n=(e>1e11?e/1e3:e)*1e3;else if(typeof e==`string`&&e.trim()){let t=Date.parse(e);Number.isFinite(t)&&(n=t)}return n==null?null:Math.max(0,(t-n)/1e3)}function ea(e,t=Date.now()){if(!e)return null;let n=$i(e.attributes?.last_seen,t);if(n!=null)return n;let r=e.last_reported??e.last_updated;if(!r)return null;let i=Date.parse(r);return Number.isFinite(i)?Math.max(0,(t-i)/1e3):null}T(),k(),z();var ta=[`occupancy`,`motion`,`presence`],na=[`window`,`door`,`opening`],ra=[`sensor`,`binary_sensor`,`switch`,`input_boolean`,`water_heater`],ia=[``,`power`,`binary`,`energy`],aa=[`volatile_organic_compounds`,`volatile_organic_compounds_parts`,`aqi`],oa=[`fan`,`switch`,`input_boolean`],sa={temp:`temperature_sensor`,humidity:`humidity_sensor`,co2:`co2_sensor`,voc:`voc_sensor`,ventilation:`ventilation_entity`},ca={humidity:{primary:`humidity_sensor`,backups:`backup_humidity_sensors`,numeric:!0,unit:`%`,min:-20,max:20,step:.5},co2:{primary:`co2_sensor`,backups:`backup_co2_sensors`,numeric:!0,unit:`ppm`,min:-500,max:500,step:10},voc:{primary:`voc_sensor`,backups:`backup_voc_sensors`,numeric:!0,unit:``,min:-1e3,max:1e3,step:1},ancillary:{list:`ancillary_sources`,numeric:!0,unit:``,min:-1e3,max:1e3,step:1},occupancy:{list:`occupancy_sensors`,numeric:!1,unit:``,min:0,max:0,step:1},window:{list:`window_sensors`,numeric:!1,unit:``,min:0,max:0,step:1},ventilation:{primary:`ventilation_entity`,backups:`backup_ventilation_sensors`,numeric:!1,unit:``,min:0,max:0,step:1}},W=class extends w{constructor(...e){super(...e),this.temperatureSensor=``,this.humiditySensor=``,this.backupTemperatureSensors=[],this.sensorCalibration={},this.sensorCalibrateFrom={},this.sensorAutoCalibrate=!0,this.sensorFrozenCheck=null,this.backupHumiditySensors=[],this.backupCo2Sensors=[],this.backupVocSensors=[],this.backupVentilationSensors=[],this.sensorGroups={},this.sensorFrozenCheckEnabled=!1,this.sensorAutoCalibrateEnabled=!0,this.occupancySensors=new Set,this.occupancyEcoEnabled=!1,this.occupancyEcoDelay=15,this.occupancyManualEnabled=!1,this.occupancyManualResumeDelay=15,this.windowSensors=new Set,this.windowOpenDelay=0,this.windowCloseDelay=0,this.ancillarySources=[],this.co2Sensor=``,this.co2Threshold=yt,this.vocSensor=``,this.vocThreshold=null,this.ventilationEntity=``,this.heatingSystemType=``,this.editing=!1,this.outdoor=!1,this.language=`en`,this._pickerFor=null,this._calFromOpen={},this._focusKind=null,this._areaIds=new Set}static{this.styles=[L,$n,Ii,l`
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
    `]}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderViewMode(){let e=this.hass.language,t=[this.windowOpenDelay?`${A(`devices.window_open_delay`,e)}: ${this.windowOpenDelay} s`:``,this.windowCloseDelay?`${A(`devices.window_close_delay`,e)}: ${this.windowCloseDelay} s`:``].filter(Boolean),n=this.occupancySensors.size===0?``:this.occupancyManualEnabled?A(`devices.occupancy_manual_view`,e,{time:Ot(this.occupancyManualResumeDelay,e)}):this.occupancyEcoEnabled?A(`devices.occupancy_eco_view`,e,{time:Ot(this.occupancyEcoDelay,e)}):``;return x`
      ${this.temperatureSensor?this._row(this.temperatureSensor,`mdi:thermometer`,this.temperatureSensor.startsWith(`climate.`)?`${A(`detail.sensors.temperature`,e)} · ${A(`sensors.device_sensor`,e)}`:A(`detail.sensors.temperature`,e),this._tempValue(this.temperatureSensor)):x`<rs-list-row
              clickable
              chevron
              icon="mdi:thermometer-off"
              .heading=${A(`detail.sensors.temperature`,e)}
              .secondary=${A(this.outdoor?`sensors.outdoor_no_temperature`:`detail.sensors.no_temperature`,e)}
              @row-click=${this._fireEdit}
            ></rs-list-row>`}
      ${this.humiditySensor?this._row(this.humiditySensor,`mdi:water-percent`,A(`detail.sensors.humidity`,e),this._humidityValue(this.humiditySensor)):C}
      ${this.outdoor?C:this._renderControlRows(t,n)}
      ${this.outdoor?C:this._renderAirRows()}
      <rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`detail.sensors.add`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>
    `}_renderControlRows(e,t){let n=this.hass.language;return x`
      ${[...this.windowSensors].map(t=>{let r=this.hass.states[t]?.state===`on`;return this._row(t,r?`mdi:window-open-variant`:`mdi:window-closed-variant`,[A(`detail.sensors.window`,n),...e].join(` · `),this._binaryValue(t,`detail.sensors.open`,`detail.sensors.closed`),r?`var(--rs-warn)`:``)})}
      ${[...this.occupancySensors].map(e=>{let r=this.hass.states[e]?.state===`on`;return this._row(e,`mdi:motion-sensor`,[A(`detail.sensors.occupancy`,n),t].filter(Boolean).join(` · `),this._binaryValue(e,`detail.sensors.occupied`,`detail.sensors.free`),r?`var(--rs-ok)`:``)})}
      ${this.ancillarySources.map(e=>this._row(e.entity_id,`mdi:heat-wave`,[A(`detail.sensors.ancillary`,n),this._ancillaryKindNote(e,n)].filter(Boolean).join(` · `),this._auxValue(e),this._auxActive(e)?`var(--rs-warn)`:``))}
    `}_ancillaryKindNote(e,t){let n=e.kind||A(`sensors.ancillary_kind_auto`,t);return e.nominal_w?`${n} · ${Math.round(e.nominal_w)} W`:n}_auxActive(e){let t=this.hass.states[e.entity_id]?.state;return t==null||t===`unavailable`||t===`unknown`?!1:e.kind===`power`||e.kind===`energy`?this._auxDuty(e)>.03:[`on`,`heating`,`active`,`running`,`boosting`,`drying`].includes(String(t))}_auxDuty(e){let t=Number(this.hass.states[e.entity_id]?.state);if(!Number.isFinite(t)||!e.nominal_w)return 0;let n=String(this.hass.states[e.entity_id]?.attributes?.unit_of_measurement??`W`).toLowerCase(),r=n===`kw`?t*1e3:n===`mw`?t*1e6:t;return Math.min(1,r/e.nominal_w)}_auxValue(e){if(e.kind===`energy`)return``;let t=this.hass.states[e.entity_id]?.state;return t==null||t===`unavailable`||t===`unknown`?``:e.kind===`power`?`${this._numberValue(e.entity_id)}`:this._binaryValue(e.entity_id,`sensors.ancillary_running`,`sensors.ancillary_idle`)}_renderAuxSettings(e){return x`${this.ancillarySources.map(t=>x`
      <div class="cal-row">
        <label class="backup-heading">${this._entityName(t.entity_id)}</label>
        <select
          aria-label=${A(`sensors.ancillary_kind`,e)}
          @change=${e=>this._updateAux(t.entity_id,{kind:Gn(e)})}
        >
          ${ia.map(n=>x`<option value=${n} ?selected=${t.kind===n}>
                ${A(n===``?`sensors.ancillary_kind_auto`:`sensors.ancillary_kind_${n}`,e)}
              </option>`)}
        </select>
        <rs-number-field
          .label=${A(`sensors.ancillary_nominal`,e)}
          suffix="W"
          .min=${0}
          .max=${2e4}
          .step=${100}
          .value=${t.nominal_w}
          @value-changed=${e=>this._updateAux(t.entity_id,{nominal_w:e.detail.value})}
        ></rs-number-field>
      </div>
    `)}`}_renderAirRows(){let e=this.hass.language,t=this.live?.air_quality_bad?this.live.air_quality_reason:null,n=this.vocThreshold==null?A(`sensors.voc_not_judged`,e):``;return x`
      ${this.co2Sensor?this._row(this.co2Sensor,`mdi:molecule-co2`,[A(`detail.sensors.co2`,e),t===`co2`?A(`sensors.air_bad`,e):``].filter(Boolean).join(` · `),this._numberValue(this.co2Sensor),t===`co2`?`var(--rs-warn)`:``):C}
      ${this.vocSensor?this._row(this.vocSensor,`mdi:air-filter`,[A(`detail.sensors.voc`,e),t===`voc`?A(`sensors.air_bad`,e):n].filter(Boolean).join(` · `),this._numberValue(this.vocSensor),t===`voc`?`var(--rs-warn)`:``):C}
      ${this.ventilationEntity&&(this.co2Sensor||this.vocSensor)?this._row(this.ventilationEntity,`mdi:fan`,[A(`detail.sensors.ventilation`,e),this.live?.ventilation_active?A(`sensors.ventilation_running`,e):``].filter(Boolean).join(` · `),this._onOffValue(this.ventilationEntity),this.live?.ventilation_active?`var(--rs-ok)`:``):C}
    `}_row(e,t,n,r,i=``){let a=this.hass.states[e]?.attributes?.friendly_name||e;return x`<rs-list-row
      clickable
      chevron
      .icon=${t}
      .iconColor=${i}
      icon-label=${A(`detail.more_info`,this.hass.language)}
      .heading=${a}
      .secondary=${n}
      .value=${r}
      @row-click=${this._fireEdit}
      @icon-click=${()=>Kn(this,e)}
    ></rs-list-row>`}_tempValue(e){let t=this.hass.states[e],n=e.startsWith(`climate.`)?t?.attributes?.current_temperature:t?.state,r=Number(n);return n==null||n===``||!Number.isFinite(r)?t?A(`detail.devices.unavailable`,this.hass.language):``:`${M(r,1)}\u00a0${P(this.hass)}`}_humidityValue(e){let t=this.hass.states[e],n=Number(t?.state);return t?.state!=null&&t.state!==``&&Number.isFinite(n)?N(n):t?A(`detail.devices.unavailable`,this.hass.language):``}_numberValue(e){let t=this.hass.states[e],n=Number(t?.state);if(t?.state==null||t.state===``||!Number.isFinite(n))return t?A(`detail.devices.unavailable`,this.hass.language):``;let r=t.attributes?.unit_of_measurement;return[M(n,0,Math.abs(n)<10?2:0),r].filter(Boolean).join(`\xA0`)}_onOffValue(e){let t=this.hass.states[e]?.state;return A(t===`on`?`detail.on`:t===`off`?`detail.off`:`detail.devices.unavailable`,this.hass.language)}_binaryValue(e,t,n){let r=this.hass.states[e]?.state;return A(r===`on`?t:r===`off`?n:`detail.devices.unavailable`,this.hass.language)}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}updated(e){if(e.has(`_pickerFor`)&&e.get(`_pickerFor`)!==void 0&&this._focusPicker(e.get(`_pickerFor`)),!this._focusKind||!this.editing||![`temperatureSensor`,`humiditySensor`,`occupancySensors`,`windowSensors`,`co2Sensor`,`vocSensor`,`ventilationEntity`].some(t=>e.has(t)))return;let t=this.renderRoot.querySelector(`section[data-kind="${this._focusKind}"]`);this._focusKind=null;let n=t?.querySelector(`rs-list-row[clickable], rs-icon-button`);n?.updateComplete?.then(()=>n.focus())}_accepts(e,t){let n=this.hass.states[t]?.attributes??{},r=t.split(`.`)[0],i=n.device_class;switch(e){case`temp`:return r===`sensor`&&i===`temperature`||r===`climate`&&n.current_temperature!=null||r===`input_number`&&n.unit_of_measurement!==`%`;case`humidity`:return r===`sensor`&&i===`humidity`||r===`input_number`&&n.unit_of_measurement===`%`;case`occupancy`:return r===`binary_sensor`&&ta.includes(i??``)||r===`input_boolean`;case`window`:return r===`binary_sensor`&&na.includes(i??``);case`co2`:return r===`sensor`&&i===`carbon_dioxide`;case`voc`:return r===`sensor`&&(aa.includes(i??``)||!i&&/voc/i.test(t));case`ventilation`:return oa.includes(r);case`ancillary`:return ra.includes(r)}}_single(e){return{temp:this.temperatureSensor,humidity:this.humiditySensor,co2:this.co2Sensor,voc:this.vocSensor,ventilation:this.ventilationEntity}[e]}_assigned(e){return e===`occupancy`||e===`window`?[...e===`occupancy`?this.occupancySensors:this.windowSensors]:e===`ancillary`?this.ancillarySources.map(e=>e.entity_id):e===`temp`?this._tempRanked():ca[e]?.list?this._assignedList(e):[this._groupPrimary(e),...this._groupBackups(e)].filter(Boolean)}_assignedList(e){return e===`ancillary`?this.ancillarySources.map(e=>e.entity_id):[...e===`occupancy`?this.occupancySensors:this.windowSensors]}_groupPrimary(e){return this._single(e)}_groupBackups(e){switch(e){case`humidity`:return this.backupHumiditySensors??[];case`co2`:return this.backupCo2Sensors??[];case`voc`:return this.backupVocSensors??[];case`ventilation`:return this.backupVentilationSensors??[];default:return[]}}_commitGroupRanked(e,t){let n=e===`temp`?void 0:ca[e];if(n?.list){if(e===`ancillary`){let e=new Map(this.ancillarySources.map(e=>[e.entity_id,e]));this._commitAux(t.map(t=>e.get(t)??{entity_id:t,kind:``,nominal_w:0,label:``}))}else this._fireSensorChanged(n.list,[...t])}else n?.primary&&n?.backups&&(this._fireSensorChanged(n.primary,t[0]??``),this._fireSensorChanged(n.backups,t.slice(1)))}_moveGroup(e,t,n){let r=[...this._assigned(e)],i=t+n;i<0||i>=r.length||([r[t],r[i]]=[r[i],r[t]],e===`temp`?this._commitRanked(r):this._commitGroupRanked(e,r))}_removeGroup(e,t){let n=[...this._assigned(e)];n.splice(t,1),e===`temp`?this._commitRanked(n):this._commitGroupRanked(e,n)}_groupDetail(e,t){return this.live?.sensor_groups?.[e]?.details?.find(e=>e.entity===t)}_groupSwitch(e,t){let n=this.sensorGroups[e]?.[t];return typeof n==`boolean`?n:t===`frozen_check`&&typeof this.sensorFrozenCheck==`boolean`?this.sensorFrozenCheck:t===`auto_calibrate`&&typeof this.sensorAutoCalibrate==`boolean`?this.sensorAutoCalibrate:t===`frozen_check`?this.sensorFrozenCheckEnabled:this.sensorAutoCalibrateEnabled}_setGroupSwitch(e,t,n){this._setGroupConfig(e,{[t]:n})}_setGroupConfig(e,t){let n={...this.sensorGroups,[e]:{...this.sensorGroups[e]??{},...t}};this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_groups`,value:n},bubbles:!0,composed:!0}))}_tempRanked(){return[this.temperatureSensor,...this.backupTemperatureSensors??[]].filter(Boolean)}_renderEditMode(){let e=Nt(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>!e.substring(e.indexOf(`.`)+1).startsWith(`thermalaccountant_`));this._areaIds=new Set(e);let t=t=>this.hass?.states?e.filter(e=>!e.startsWith(`input_number.`)&&(t!==`ventilation`||e.startsWith(`fan.`))&&this._accepts(t,e)):[],n=this.hass.language;return x`
      ${this._renderKind(`temp`,t(`temp`),this._renderTempTail(n),this._renderTempNote(n))}
      ${this._renderKind(`humidity`,t(`humidity`),C)}
      ${this.outdoor?C:x`${this._renderKind(`window`,t(`window`),this._renderWindowSettings(n))}
            ${this._renderKind(`occupancy`,t(`occupancy`),this._renderOccupancySettings(n))}
            ${this._renderKind(`co2`,t(`co2`),this._renderCo2Settings(n))}
            ${this._renderKind(`voc`,t(`voc`),this._renderVocSettings(n))}
            ${this.outdoor?C:this._renderKind(`ancillary`,t(`ancillary`),this.ancillarySources.length?this._renderAuxSettings(n):C,x`<p class="note">${A(`sensors.ancillary_note`,n)}</p>`)}
            ${this.co2Sensor||this.vocSensor||this.ventilationEntity?this._renderKind(`ventilation`,t(`ventilation`),C,x`<p class="note">${A(`sensors.ventilation_note`,n)}</p>`):C}`}
    `}_focusPicker(e){let t=this._pickerFor??e;if(!t||this._focusKind)return;let n=this.renderRoot.querySelector(`section[data-kind="${t}"]`)?.querySelector(this._pickerFor?`ha-entity-picker`:`rs-list-row[variant=primary]`);n?.updateComplete?.then(()=>typeof n.open==`function`?n.open():n.focus())}_kindMeta(e){switch(e){case`temp`:return{icon:`mdi:thermometer`,title:`detail.sensors.temperature`,info:`sensors.temp_info`};case`humidity`:return{icon:`mdi:water-percent`,title:`detail.sensors.humidity`,info:`sensors.humidity_info`};case`window`:return{icon:`mdi:window-open-variant`,title:`detail.sensors.window`,info:`sensors.window_info`};case`occupancy`:return{icon:`mdi:motion-sensor`,title:`detail.sensors.occupancy`,info:`sensors.occupancy_info`};case`co2`:return{icon:`mdi:molecule-co2`,title:`detail.sensors.co2`,info:`sensors.co2_info`};case`voc`:return{icon:`mdi:air-filter`,title:`detail.sensors.voc`,info:`sensors.voc_info`};case`ventilation`:return{icon:`mdi:fan`,title:`detail.sensors.ventilation`,info:`sensors.ventilation_info`};case`ancillary`:return{icon:`mdi:heat-wave`,title:`detail.sensors.ancillary`,info:`sensors.ancillary_info`}}}_renderKind(e,t,n,r=C){let i=this.hass.language,a=this._kindMeta(e),o=this._assigned(e),s=e!==`occupancy`&&e!==`window`,c=t.filter(e=>!o.includes(e));return x`<section class="group" data-kind=${e}>
      <h4 class="group-title">
        <ha-icon .icon=${a.icon} aria-hidden="true"></ha-icon>
        ${A(a.title,i)}
        <rs-info-icon .text=${A(a.info,i)}></rs-info-icon>
      </h4>
      ${r}
      <div class="rows">
        ${o.map((t,n)=>e===`temp`?[this._renderTempRow(t,n,o.length,i),this._renderCalibration(t,i)]:[this._renderAssigned(e,t,n,o.length,i,this._areaIds.has(t)),ca[e]?.numeric?this._renderGroupCalibration(e,t,i):C])}
        ${!o.length&&e!==`temp`?x`<p class="note">
                ${A(e===`ventilation`?`sensors.no_ventilation`:`sensors.none_assigned`,i)}
              </p>`:C}
        ${c.map(t=>x`<rs-list-row
              clickable
              plain-icon
              icon="mdi:plus"
              .heading=${this._entityName(t)}
              .secondary=${A(e===`temp`||s&&o.length?`sensors.add_backup`:`detail.devices.add_suggestion`,i)}
              .value=${this._kindValue(e,t)}
              @row-click=${()=>this._add(e,t)}
            ></rs-list-row>`)}
        ${this._renderPicker(e)}
      </div>
      ${n}${e===`temp`?C:this._renderGroupTail(e,i)}
    </section>`}_renderAssigned(e,t,n,r,i,a){let o=this._entityName(t),s=this.hass.states[t]?.state===`on`,c=this._groupDetail(e,t),l=this.live?.sensor_groups?.[e]?.suspended?.[t]??c?.suspended,u=l||e===`window`&&s?`var(--rs-warn)`:e===`occupancy`&&s?`var(--rs-ok)`:``,d=e===`window`?s?`mdi:window-open-variant`:`mdi:window-closed-variant`:this._kindMeta(e).icon;return x`<rs-list-row
      single-line
      .icon=${d}
      .iconColor=${u}
      icon-label=${A(`detail.more_info`,i)}
      .heading=${o}
      .secondary=${[`#${n+1}`,t,l?A(`sensors.suspended_reason`,i,{reason:this.live?.sensor_groups?.[e]?.suspended?.[t]??``}):``,a?``:A(`devices.other_area`,i)].filter(Boolean).join(` · `)}
      .value=${this._kindValue(e,t)}
      @icon-click=${()=>Kn(this,t)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${A(`common.move_up_named`,i,{name:o})}
        ?disabled=${n===0}
        @click=${()=>this._moveGroup(e,n,-1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${A(`common.move_down_named`,i,{name:o})}
        ?disabled=${n===r-1}
        @click=${()=>this._moveGroup(e,n,1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${A(`common.remove_named`,i,{name:o})}
        @click=${()=>this._removeGroup(e,n)}
      ></rs-icon-button>
    </rs-list-row>`}_renderGroupCalibration(e,t,n){let r=ca[e];if(!r?.numeric)return C;let i=this.sensorGroups[e]??{},a=this._groupDetail(e,t),o=i.calibration?.[t],s=a?.learned||a?.learned_raw||0,c=o??(Math.abs(s)>=.05?Number(s.toFixed(1)):null),l=i.calibrate_from?.[t]??``,u=`${e}:${t}`;if(this._calFromOpen[u]??l!==``){let r=this._assigned(e).filter(e=>e!==t);return l&&!r.includes(l)&&r.push(l),x`<div class="cal-row">
        <ha-select
          .label=${A(`sensors.calibrate_from`,n)}
          .options=${[{value:``,label:A(`sensors.calibrate_from_clear`,n)},...r.map(e=>({value:e,label:this._entityName(e)}))]}
          .value=${l}
          naturalMenuWidth
          @selected=${n=>this._pickGroupCalibrateFrom(e,t,Gn(n))}
          @closed=${e=>e.stopPropagation()}
        ></ha-select>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${A(`sensors.calibration`,n)}
          @click=${()=>{this._calFromOpen={...this._calFromOpen,[u]:!1}}}
        ></rs-icon-button>
      </div>`}return x`<div class="cal-row">
      <rs-number-field
        .label=${A(`sensors.calibration`,n)}
        .info=${A(`sensors.calibration_info`,n)}
        .hint=${A(`sensors.calibration_hint`,n)}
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
        .label=${A(`sensors.calibrate_from`,n)}
        ?disabled=${this._assigned(e).length<2}
        @click=${()=>{this._calFromOpen={...this._calFromOpen,[u]:!0}}}
      ></rs-icon-button>
    </div>`}_setGroupCalibration(e,t,n){let r={...(this.sensorGroups[e]??{}).calibration??{}};n==null||n===0?delete r[t]:r[t]=n,this._setGroupConfig(e,{calibration:r}),(n==null||n===0)&&this._groupDetail(e,t)?.learned_n&&this._resetLearned(t)}_pickGroupCalibrateFrom(e,t,n){let r={...(this.sensorGroups[e]??{}).calibrate_from??{}};!n||n===t?delete r[t]:r[t]=n,this._calFromOpen={...this._calFromOpen,[`${e}:${t}`]:!1},this._setGroupConfig(e,{calibrate_from:r})}_renderGroupTail(e,t){let n=e===`temp`||ca[e]?.numeric;return x`<div class="temp-backup">
      ${n?x`<rs-list-row
              switch
              wrap
              .heading=${A(`sensors.auto_calibrate`,t)}
              .secondary=${A(`sensors.auto_calibrate_info`,t)}
              .checked=${this._groupSwitch(e,`auto_calibrate`)}
              @toggle-changed=${t=>this._setGroupSwitch(e,`auto_calibrate`,t.detail)}
            ></rs-list-row>`:C}
      <rs-list-row
        switch
        wrap
        .heading=${A(`sensors.frozen_check`,t)}
        .secondary=${A(`sensors.frozen_check_info`,t)}
        .checked=${this._groupSwitch(e,`frozen_check`)}
        @toggle-changed=${t=>this._setGroupSwitch(e,`frozen_check`,t.detail)}
      ></rs-list-row>
    </div>`}_renderTempRow(e,t,n,r){let i=this._entityName(e),a=this.live?.sensor_suspended?.[e];return x`<rs-list-row
      single-line
      .icon=${this._kindMeta(`temp`).icon}
      .iconColor=${a?`var(--rs-warn)`:``}
      icon-label=${A(`detail.more_info`,r)}
      .heading=${i}
      .secondary=${[`#${t+1}`,e,a?A(`sensors.suspended_reason`,r,{reason:a}):this._reportedAgo(e,r),e.startsWith(`climate.`)?A(`sensors.device_sensor`,r):``,this._areaIds.has(e)?``:A(`devices.other_area`,r)].filter(Boolean).join(` · `)}
      .value=${this._tempValue(e)}
      @icon-click=${()=>Kn(this,e)}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-up"
        .label=${A(`common.move_up_named`,r,{name:i})}
        ?disabled=${t===0}
        @click=${()=>this._moveTemp(t,-1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:arrow-down"
        .label=${A(`common.move_down_named`,r,{name:i})}
        ?disabled=${t===n-1}
        @click=${()=>this._moveTemp(t,1)}
      ></rs-icon-button>
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${A(`common.remove_named`,r,{name:i})}
        @click=${()=>{this._focusKind=`temp`,this._removeTemp(t)}}
      ></rs-icon-button>
    </rs-list-row>`}_renderCalibration(e,t){let n=this.sensorCalibrateFrom[e]??``,r=this._calFromOpen[e]??n!==``,i=this._sourceDetail(e);return r?x`<div class="cal-row">
        <ha-select
          .label=${A(`sensors.calibrate_from`,t)}
          .options=${this._calibrateFromOptions(e,n,t)}
          .value=${n}
          naturalMenuWidth
          @selected=${t=>this._pickCalibrateFrom(e,Gn(t))}
          @closed=${e=>e.stopPropagation()}
        ></ha-select>
        ${this._calNote(e,i,n,t)}
        <rs-info-icon .text=${A(`sensors.calibrate_from_info`,t)}></rs-info-icon>
        <rs-icon-button
          size="sm"
          icon="mdi:plus-minus"
          .label=${A(`sensors.calibration`,t)}
          @click=${()=>{this._calFromOpen={...this._calFromOpen,[e]:!1}}}
        ></rs-icon-button>
      </div>`:x`<div class="cal-row">
      <rs-number-field
        .label=${A(`sensors.calibration`,t)}
        .info=${A(`sensors.calibration_info`,t)}
        .hint=${A(`sensors.calibration_hint`,t)}
        suffix=${P(this.hass)}
        allow-empty
        .min=${-18}
        .max=${18}
        .step=${.1}
        .value=${this.sensorCalibration[e]==null?Math.abs(this._learnedInForce(e))>=.05?Number(I(this._learnedInForce(e),this.hass).toFixed(1)):null:I(this.sensorCalibration[e],this.hass)}
        @value-changed=${t=>this._setCalibration(e,t.detail.value==null?null:en(t.detail.value,this.hass))}
      ></rs-number-field>
      <rs-icon-button
        size="sm"
        icon="mdi:target-variant"
        .label=${A(`sensors.calibrate_from`,t)}
        ?disabled=${this._tempRanked().length<2}
        @click=${()=>{this._calFromOpen={...this._calFromOpen,[e]:!0}}}
      ></rs-icon-button>
    </div>`}_calibrateFromOptions(e,t,n){let r=this._tempRanked().filter(t=>t!==e);return t&&!r.includes(t)&&r.push(t),[{value:``,label:A(`sensors.calibrate_from_clear`,n)},...r.map(e=>{let t=this._sourceDetail(e);return this._isLive(t)?{value:e,label:this._entityName(e)}:{value:e,label:`${this._entityName(e)} (${A(`sensors.calibrate_from_stale`,n)})`,disabled:!0}})]}_sourceDetail(e){return(this.live?.temp_source_details??[]).find(t=>t.entity===e)}_reportedAgo(e,t){let n=this._sourceDetail(e),r=n?.age_min==null?ea(this.hass.states[e]):n.age_min*60;if(r==null)return A(`sensors.no_report`,t);let i=r/60;return i<1?A(`sensors.reported_now`,t):A(`sensors.reported_ago`,t,{time:Ot(i,t)})}_isLive(e){return e!=null&&!e.suspended&&e.value!=null&&e.age_min!=null&&e.age_min<=5}_pickCalibrateFrom(e,t){if(!t){let t={...this.sensorCalibrateFrom??{}};delete t[e],this._calFromOpen={...this._calFromOpen,[e]:!1},this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibrate_from`,value:t},bubbles:!0,composed:!0}));return}if(t===e)return;let n=this._sourceDetail(t);if(!this._isLive(n))return;let r=this._sourceDetail(e),i={...this.sensorCalibrateFrom??{}};i[e]=t;let a={...this.sensorCalibration??{}};if(r&&r.value!=null){let t=Math.max(-10,Math.min(10,(a[e]??0)+n.value-r.value));a[e]=Math.round(t*10)/10}this._calFromOpen={...this._calFromOpen,[e]:!1},this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibrate_from`,value:i},bubbles:!0,composed:!0})),this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibration`,value:a},bubbles:!0,composed:!0}))}_calNote(e,t,n,r){let i=(t?.manual??this.sensorCalibration[e]??0)+(t&&(t.learned||t.learned_raw)||0),a=`${i>0?`+`:``}${I(i,this.hass).toFixed(1)}`,o=t&&t.learned_n>0&&t.learned_n<3?` · ${t.learned_n}/3`:``;return x`<span class="cal-note"
      >${n?A(`sensors.calibrate_from_note`,r,{offset:`${a}${o}`,name:this._entityName(n)}):`(${a}${o})`}</span
    >`}_renderPicker(e){let t=this.hass.language,n=A(this._assigned(e).length?`sensors.choose_other`:`sensors.choose`,t);if(this._pickerFor!==e)return x`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:magnify"
        .heading=${n}
        @row-click=${()=>{this._pickerFor=e}}
      ></rs-list-row>`;let r={temp:[`sensor`,`climate`,`input_number`],humidity:[`sensor`,`input_number`],occupancy:[`binary_sensor`,`input_boolean`],window:[`binary_sensor`],co2:[`sensor`],voc:[`sensor`],ventilation:oa,ancillary:ra}[e];return x`<div class="picker">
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
        .label=${A(`common.close`,t)}
        @click=${()=>{this._pickerFor=null}}
      ></rs-icon-button>
    </div>`}_kindValue(e,t){return e===`temp`?this._tempValue(t):e===`humidity`?this._humidityValue(t):e===`co2`||e===`voc`?this._numberValue(t):e===`ventilation`?this._onOffValue(t):e===`window`?this._binaryValue(t,`detail.sensors.open`,`detail.sensors.closed`):this._binaryValue(t,`detail.sensors.occupied`,`detail.sensors.free`)}_entityName(e){return this.hass.states[e]?.attributes?.friendly_name||e}_renderTempNote(e){let t=this.outdoor?`sensors.outdoor_note`:this.temperatureSensor?this.temperatureSensor.startsWith(`climate.`)?`sensors.device_sensor_note`:`sensors.full_control_note`:`detail.sensors.no_temperature`;return x`<p class="note">${A(t,e)}</p>`}_renderWindowSettings(e){return this.windowSensors.size===0?C:x`
      <div class="pair">
        <rs-number-field
          .label=${A(`devices.window_open_delay`,e)}
          .info=${A(`sensors.window_open_delay_info`,e)}
          suffix="s"
          .min=${0}
          .value=${this.windowOpenDelay}
          @value-changed=${e=>this._fireSensorChanged(`window_open_delay`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${A(`devices.window_close_delay`,e)}
          .info=${A(`sensors.window_close_delay_info`,e)}
          suffix="s"
          .min=${0}
          .value=${this.windowCloseDelay}
          @value-changed=${e=>this._fireSensorChanged(`window_close_delay`,e.detail.value)}
        ></rs-number-field>
      </div>
      ${this.heatingSystemType===`underfloor`&&this.windowOpenDelay<300?x`<p class="note warn">
              <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
              <span>${A(`devices.underfloor_delay_hint`,e)}</span>
            </p>`:C}
    `}_renderOccupancySettings(e){return this.occupancySensors.size===0?C:x`
      <rs-list-row
        switch
        wrap
        .heading=${A(`devices.occupancy_eco`,e)}
        .checked=${this.occupancyEcoEnabled}
        @toggle-changed=${e=>this._onOccupancyModeToggle(`eco`,e.detail)}
      >
        <rs-info-icon slot="end" .text=${A(`sensors.occupancy_eco_info`,e)}></rs-info-icon>
      </rs-list-row>
      ${this.occupancyEcoEnabled?x`<rs-number-field
              .label=${A(`devices.occupancy_eco_delay`,e)}
              .info=${A(`sensors.occupancy_eco_delay_info`,e)}
              suffix="min"
              .min=${5}
              .max=${240}
              .value=${this.occupancyEcoDelay}
              @value-changed=${e=>this._fireSensorChanged(`occupancy_eco_delay`,e.detail.value)}
            ></rs-number-field>`:C}
      <rs-list-row
        switch
        wrap
        .heading=${A(`devices.occupancy_manual`,e)}
        .checked=${this.occupancyManualEnabled}
        @toggle-changed=${e=>this._onOccupancyModeToggle(`manual`,e.detail)}
      >
        <rs-info-icon
          slot="end"
          .text=${A(`sensors.occupancy_manual_info`,e)}
        ></rs-info-icon>
      </rs-list-row>
      ${this.occupancyManualEnabled?x`<rs-number-field
              .label=${A(`devices.occupancy_manual_delay`,e)}
              .info=${A(`sensors.occupancy_manual_delay_info`,e)}
              suffix="min"
              .min=${1}
              .max=${240}
              .value=${this.occupancyManualResumeDelay}
              @value-changed=${e=>this._fireSensorChanged(`occupancy_manual_resume_delay`,e.detail.value)}
            ></rs-number-field>`:C}
    `}_onOccupancyModeToggle(e,t){e===`eco`?(this._fireSensorChanged(`occupancy_eco_enabled`,t),t&&this.occupancyManualEnabled&&this._fireSensorChanged(`occupancy_manual_enabled`,!1)):(this._fireSensorChanged(`occupancy_manual_enabled`,t),t&&this.occupancyEcoEnabled&&this._fireSensorChanged(`occupancy_eco_enabled`,!1))}_add(e,t){if(this._pickerFor=null,this._focusKind=e,e===`temp`){this._addTemp(t);return}let n=[...this._assigned(e),t];this._commitGroupRanked(e,n)}_addTemp(e){this.temperatureSensor?this._commitBackups([...this.backupTemperatureSensors,e]):this._onSensorSelected(e,`temp`)}_moveTemp(e,t){let n=this._tempRanked(),r=e+t;r<0||r>=n.length||([n[e],n[r]]=[n[r],n[e]],this._commitRanked(n))}_removeTemp(e){let t=this._tempRanked();t.splice(e,1),this._commitRanked(t)}_commitRanked(e){this._onSensorSelected(e[0]??``,`temp`),this._commitBackups(e.slice(1))}_commitAux(e){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`ancillary_sources`,value:e},bubbles:!0,composed:!0}))}_updateAux(e,t){this._commitAux(this.ancillarySources.map(n=>n.entity_id===e?{...n,...t}:n))}_onSensorSelected(e,t){let n=sa[t];this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:n,value:e},bubbles:!0,composed:!0}))}_renderCo2Settings(e){return this.co2Sensor?x`<rs-number-field
      .label=${A(`sensors.air_threshold`,e)}
      .info=${A(`sensors.co2_threshold_info`,e)}
      suffix="ppm"
      .min=${800}
      .max=${bt}
      .step=${50}
      .value=${this.co2Threshold}
      @value-changed=${e=>this._fireSensorChanged(`co2_threshold`,e.detail.value)}
    ></rs-number-field>`:C}_renderVocSettings(e){if(!this.vocSensor)return C;let t=this.hass.states[this.vocSensor]?.attributes?.unit_of_measurement??``;return x`<rs-number-field
      .label=${A(`sensors.air_threshold`,e)}
      .info=${A(`sensors.voc_threshold_info`,e)}
      .hint=${this.vocThreshold==null?A(`sensors.voc_not_judged`,e):``}
      .suffix=${t}
      allow-empty
      .min=${.1}
      .max=${1e6}
      .step=${.1}
      .value=${this.vocThreshold}
      @value-changed=${e=>this._fireSensorChanged(`voc_threshold`,e.detail.value)}
    ></rs-number-field>`}_renderTempTail(e){let t=this.live?.temp_source;return x`<div class="temp-backup">
      ${this._renderSourceTable(e)} ${this._renderGroupTail(`temp`,e)}
      ${t&&t!==`primary`&&t!==`managed`?x`<p class="note">
              ${A(`sensors.source_active`,e,{source:this._sourceLabel(t,this.live?.temp_source_entity??``,e)})}
            </p>`:C}
    </div>`}_renderSourceTable(e){let t=this.live?.temp_source_details??[];return t.length<2?C:x`<div class="src-table">
      <div class="backup-heading">${A(`sensors.src_table_title`,e)}</div>
      ${t.map(t=>{let n=String(this._tempRanked().indexOf(t.entity)+1),r=t.manual+(t.learned||t.learned_raw||0);return x`<div class="src-row${t.active?` src-active`:``}">
          <span class="backup-order">${n}</span>
          <span class="backup-name"
            >${this._entityName(t.entity)}${t.unit?` · ${A(t.corrected?`sensors.device_sensor`:`sensors.device_sensor_unlearned`,e)}`:``}${t.suspended?` · ${A(`sensors.suspended`,e)}`:``}</span
          >
          <span class="src-val">${tn(t.value,this.hass)}</span>
          <span class="src-off"
            >(${r>0?`+`:``}${I(r,this.hass).toFixed(1)})</span
          >
          <span class="src-age"
            >${t.age_min==null?``:A(`sensors.src_age`,e,{age:String(Math.max(0,Math.round(t.age_min)))})}</span
          >
        </div>`})}
    </div>`}_sourceLabel(e,t,n){return e===`backup`?`${A(`sensors.source_backup`,n)}: ${this._entityName(t)}`:A(e===`cache`?`sensors.source_cache`:`sensors.source_none`,n)}_commitBackups(e){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`backup_temperature_sensors`,value:e},bubbles:!0,composed:!0}))}_setCalibration(e,t){let n={...this.sensorCalibration??{}};t===null||t===0?delete n[e]:n[e]=t,this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:`sensor_calibration`,value:n},bubbles:!0,composed:!0})),(t===null||t===0)&&this._hasLearned(e)&&this._resetLearned(e)}_learnedInForce(e){let t=this._sourceDetail(e);return t?(t.learned||t.learned_raw||0)-(t.head||0):0}_hasLearned(e){let t=this._sourceDetail(e);return t?t.learned_n>0||(t.head_n??0)>0||Math.abs(this._learnedInForce(e))>=.05:!1}async _resetLearned(e){let t=this.hass.language;try{await this.hass.callWS({type:`thermalaccountant/offsets/reset`,entity_id:e}),Qi(this,A(`sensors.learned_reset_done`,t,{name:this._entityName(e)}),t)}catch{Qi(this,A(`sensors.learned_reset_failed`,t),t)}}_fireSensorChanged(e,t){this.dispatchEvent(new CustomEvent(`sensor-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],W.prototype,`hass`,void 0),R([D({attribute:!1})],W.prototype,`area`,void 0),R([D({type:String})],W.prototype,`temperatureSensor`,void 0),R([D({type:String})],W.prototype,`humiditySensor`,void 0),R([D({attribute:!1})],W.prototype,`backupTemperatureSensors`,void 0),R([D({attribute:!1})],W.prototype,`sensorCalibration`,void 0),R([D({attribute:!1})],W.prototype,`sensorCalibrateFrom`,void 0),R([D({type:Boolean})],W.prototype,`sensorAutoCalibrate`,void 0),R([D({attribute:!1})],W.prototype,`sensorFrozenCheck`,void 0),R([D({attribute:!1})],W.prototype,`backupHumiditySensors`,void 0),R([D({attribute:!1})],W.prototype,`backupCo2Sensors`,void 0),R([D({attribute:!1})],W.prototype,`backupVocSensors`,void 0),R([D({attribute:!1})],W.prototype,`backupVentilationSensors`,void 0),R([D({attribute:!1})],W.prototype,`sensorGroups`,void 0),R([D({type:Boolean})],W.prototype,`sensorFrozenCheckEnabled`,void 0),R([D({type:Boolean})],W.prototype,`sensorAutoCalibrateEnabled`,void 0),R([D({attribute:!1})],W.prototype,`occupancySensors`,void 0),R([D({type:Boolean})],W.prototype,`occupancyEcoEnabled`,void 0),R([D({type:Number})],W.prototype,`occupancyEcoDelay`,void 0),R([D({type:Boolean})],W.prototype,`occupancyManualEnabled`,void 0),R([D({type:Number})],W.prototype,`occupancyManualResumeDelay`,void 0),R([D({attribute:!1})],W.prototype,`windowSensors`,void 0),R([D({type:Number})],W.prototype,`windowOpenDelay`,void 0),R([D({type:Number})],W.prototype,`windowCloseDelay`,void 0),R([D({attribute:!1})],W.prototype,`ancillarySources`,void 0),R([D({type:String})],W.prototype,`co2Sensor`,void 0),R([D({type:Number})],W.prototype,`co2Threshold`,void 0),R([D({type:String})],W.prototype,`vocSensor`,void 0),R([D({attribute:!1})],W.prototype,`vocThreshold`,void 0),R([D({type:String})],W.prototype,`ventilationEntity`,void 0),R([D({attribute:!1})],W.prototype,`live`,void 0),R([D({type:String})],W.prototype,`heatingSystemType`,void 0),R([D({type:Boolean})],W.prototype,`editing`,void 0),R([D({type:Boolean})],W.prototype,`outdoor`,void 0),R([D()],W.prototype,`language`,void 0),R([O()],W.prototype,`_pickerFor`,void 0),R([O()],W.prototype,`_calFromOpen`,void 0),W=R([E(`rs-sensor-section`)],W),T(),k(),z();var la=`auto`,ua=`perm`,da=15e3,fa=class extends w{constructor(...e){super(...e),this.climateMode=`auto`,this.comfortHeat=21,this.comfortCool=24,this.ecoHeat=17,this.ecoCool=27,this.language=`en`,this.disabled=!1,this.deviceOverrideHold=null,this._overridePending=null,this._overrideCustomHeat=21,this._overrideCustomCool=24,this._overrideError=``,this._holdSel=null,this._optimisticOverride=null,this._optimisticClear=!1,this._optimisticSince=0,this._lastFired=``}static{this.styles=[L,ci,l`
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
    `]}updated(e){if(e.has(`deviceOverrideHold`)&&this._holdSel!==null&&un(this.deviceOverrideHold)===this._holdSel&&(this._holdSel=null),e.has(`config`)&&this.config?.live){let e=this.config.live,t=Date.now()-this._optimisticSince>da;this._optimisticOverride&&(e.override_active&&e.override_type===this._optimisticOverride.type||t)&&(this._optimisticOverride=null),this._optimisticClear&&(!e.override_active||t)&&(this._optimisticClear=!1)}let t=this.getEffectiveOverride(),n=JSON.stringify(t);n!==this._lastFired&&(this._lastFired=n,this.dispatchEvent(new CustomEvent(`override-state`,{detail:t,bubbles:!0,composed:!0})))}getEffectiveOverride(){return this._optimisticClear?fn:this._optimisticOverride?{active:!0,...this._optimisticOverride}:pn(this.config?.live)}render(){let e=this.language,t=this.getEffectiveOverride(),n=this._overridePending??(t.active&&t.type?t.type:`schedule`),r=(this.config?.schedules??[]).some(e=>!!e.entity_id),i=this.disabled&&!this._overridePending,a=e=>i&&(e!==`schedule`||!t.active),o=[{value:`schedule`,label:A(r?`card.quick.schedule`:`card.quick.normal`,e),icon:r?`mdi:calendar-clock`:`mdi:home-thermometer-outline`},{value:`boost`,label:A(`override.comfort`,e),icon:`mdi:sofa`},{value:`eco`,label:A(`override.eco`,e),icon:`mdi:leaf`},{value:`custom`,label:A(`override.custom`,e),icon:`mdi:thermometer`}].map(e=>({...e,disabled:a(e.value)}));return x`
      <div class="qlabel">${A(`detail.override.label`,e)}</div>
      <rs-segmented
        reselect
        .label=${A(`detail.override.label`,e)}
        .options=${o}
        .value=${n}
        @value-changed=${this._onChoice}
      ></rs-segmented>
      ${i?x`<div class="note">${A(`detail.override.control_off`,e)}</div>`:C}
      ${this._overridePending===`custom`?this._renderCustomInputs():C}
      ${this._renderHold()}
      ${this._overridePending?x`<div class="actions">
              <button
                class="apply"
                ?disabled=${this.disabled}
                @click=${this._onConfirm}
              >
                ${A(`detail.override.apply`,e)}
              </button>
            </div>`:C}
      <div class="error" role="alert">${this._overrideError}</div>
    `}_renderHold(){let e=this.language,t=this._nextChange(),n=this._holdChoice(),r=[];t!=null&&r.push({value:la,label:A(`detail.override.until_change`,e,{time:Vt(t)})});for(let t of ln)r.push({value:String(t),label:kt(t,e)});return r.push({value:ua,label:A(`hero.permanent`,e)}),x`
      <div class="qlabel">${A(`detail.override.duration`,e)}</div>
      <rs-segmented
        size="sm"
        wrap
        .label=${A(`detail.override.duration`,e)}
        .options=${r}
        .value=${String(n)}
        @value-changed=${this._onHoldPick}
      ></rs-segmented>
    `}_holdChoice(){return this._holdSel??un(this.deviceOverrideHold)}_renderCustomInputs(){let e=(e,t)=>ui({hass:this.hass,side:t?`heat`:`cool`,label:A(e,this.language),celsius:t?this._overrideCustomHeat:this._overrideCustomCool,onChange:e=>{t?this._overrideCustomHeat=e:this._overrideCustomCool=e}});return this.climateMode===`heat_only`?x`<div class="custom">${e(`override.target`,!0)}</div>`:this.climateMode===`cool_only`?x`<div class="custom">${e(`override.target`,!1)}</div>`:x`<div class="custom">
      ${e(`override.heat_to`,!0)} ${e(`override.cool_above`,!1)}
    </div>`}_nextChange(){let e=qt(this.config,this.hass?.states);return e!=null&&e>wt()/1e3?e:null}_onChoice(e){e.stopPropagation();let t=e.detail.value;if(this._overrideError=``,t!==`schedule`&&t===this._overridePending)this._overridePending=null;else if(t===`schedule`)this._overridePending=null,this.getEffectiveOverride().active&&this._onClearOverride();else if(this._overridePending=t,t===`custom`){let e=this.getEffectiveOverride();this._overrideCustomHeat=e.type===`custom`&&e.heat!=null?e.heat:this.comfortHeat,this._overrideCustomCool=e.type===`custom`&&e.cool!=null?e.cool:this.comfortCool}}_onHoldPick(e){e.stopPropagation();let t=e.detail.value,n=t===la||t===ua?t:Number(t);n!==this._holdChoice()&&(this._holdSel=n,this._overrideError=``,this.dispatchEvent(new CustomEvent(`hold-changed`,{detail:{value:dn(n)},bubbles:!0,composed:!0})))}_onConfirm(){if(!this._overridePending)return;let e=this._holdChoice();e===la?this._onOverrideActivate(4,!0):e===ua?this._onOverrideActivate(0):this._onOverrideActivate(e)}async _onOverrideActivate(e,t=!1){if(!this._overridePending||!this.config)return;let n=this._overridePending,r={heat:this._overrideCustomHeat,cool:this._overrideCustomCool},{heat:i,cool:a}=mn(n,this.climateMode,{comfortHeat:this.comfortHeat,comfortCool:this.comfortCool,ecoHeat:this.ecoHeat,ecoCool:this.ecoCool},r);if(hn(i,a)){this._overrideError=A(`override.invalid_band`,this.language);return}let o=wt()/1e3,s=(t?this._nextChange():null)??(e>0?o+e*3600:null),c=this._optimisticOverride;this._optimisticOverride={type:n,heat:i,cool:a,until:s},this._optimisticSince=Date.now(),this._optimisticClear=!1,this._overridePending=null,this._overrideError=``;let l=gn(this.config.area_id,n,e,this.climateMode,r,t);try{await this.hass.callWS(l),this._fireRoomUpdated()}catch(e){this._optimisticOverride=c,this._overrideError=V(e,A(`override.error_set`,this.language),this.language),console.error(`Override set failed:`,e)}}async _onClearOverride(){if(this.config){this._optimisticClear=!0,this._optimisticSince=Date.now(),this._optimisticOverride=null,this._overrideError=``;try{await this.hass.callWS({type:`thermalaccountant/override/clear`,area_id:this.config.area_id}),this._fireRoomUpdated()}catch(e){this._optimisticClear=!1,this._overrideError=V(e,A(`override.error_clear`,this.language),this.language),console.error(`Override clear failed:`,e)}}}_fireRoomUpdated(){this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}};R([D({attribute:!1})],fa.prototype,`hass`,void 0),R([D({attribute:!1})],fa.prototype,`config`,void 0),R([D()],fa.prototype,`climateMode`,void 0),R([D({type:Number})],fa.prototype,`comfortHeat`,void 0),R([D({type:Number})],fa.prototype,`comfortCool`,void 0),R([D({type:Number})],fa.prototype,`ecoHeat`,void 0),R([D({type:Number})],fa.prototype,`ecoCool`,void 0),R([D()],fa.prototype,`language`,void 0),R([D({type:Boolean})],fa.prototype,`disabled`,void 0),R([D({type:Number})],fa.prototype,`deviceOverrideHold`,void 0),R([O()],fa.prototype,`_overridePending`,void 0),R([O()],fa.prototype,`_overrideCustomHeat`,void 0),R([O()],fa.prototype,`_overrideCustomCool`,void 0),R([O()],fa.prototype,`_overrideError`,void 0),R([O()],fa.prototype,`_holdSel`,void 0),R([O()],fa.prototype,`_optimisticOverride`,void 0),R([O()],fa.prototype,`_optimisticClear`,void 0),fa=R([E(`rs-override-section`)],fa),T(),k(),z();var pa=`/thermalaccountant/settings/presence`,ma=class extends w{constructor(...e){super(...e),this.presenceEnabled=!1,this.presencePersons=[],this.selectedPresencePersons=[],this.ignorePresence=!1,this.editing=!1,this.awayAction=`eco`,this.language=`en`,this._focusPersons=!1}static{this.styles=[L,Ii,l`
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
    `]}_isMissing(e){return!this.hass.states[e]}_name(e){return String(this.hass.states[e]?.attributes?.friendly_name??e.split(`.`).slice(1).join(`.`))}_state(e){let t=this.language,n=this.hass.states[e]?.state;if(n===void 0||n===`unavailable`||n===`unknown`)return{text:A(`detail.devices.unavailable`,t),home:!1};let r=e.startsWith(`person.`)||e.startsWith(`device_tracker.`)?n===`home`:n===`on`;return{text:A(r?`presence.state_home`:`presence.state_away`,t),home:r}}_inactiveReason(){return this.presenceEnabled?this.presencePersons.length===0?A(`presence.room_no_persons`,this.language):``:A(`presence.room_disabled`,this.language)}updated(){if(!this._focusPersons||!this.editing)return;this._focusPersons=!1;let e=this.renderRoot.querySelector(`.persons rs-icon-button, .persons rs-list-row[clickable]`);e?.updateComplete?.then(()=>e.focus())}render(){return this.editing?this._renderEditMode():this._renderViewMode()}_renderEditMode(){let e=this.language,t=this._inactiveReason();return x`
      ${t?x`<div class="group">
              <p class="note warn">
                <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
                <span>${t}</span>
              </p>
              ${this._renderSettingsLink()}
            </div>`:C}
      <div class="group">
        <rs-list-row
          switch
          wrap
          icon="mdi:home-off-outline"
          .heading=${A(`presence.ignore_toggle`,e)}
          .secondary=${A(`presence.ignore_sub`,e)}
          .checked=${this.ignorePresence}
          @toggle-changed=${this._onIgnoreToggle}
        >
          <rs-info-icon slot="end" .text=${A(`presence.ignore_info`,e)}></rs-info-icon>
        </rs-list-row>
      </div>
      ${this.ignorePresence?C:this._renderPersons()}
    `}_renderSettingsLink(){return x`<rs-list-row
      href=${pa}
      chevron
      icon="mdi:cog-outline"
      .heading=${A(`presence.open_settings`,this.language)}
      @click=${this._onSettingsClick}
    ></rs-list-row>`}_renderPersons(){let e=this.language,t=this.selectedPresencePersons,n=this.presencePersons.filter(e=>!t.includes(e));return x`<div class="group persons">
      <h4 class="group-title">
        ${A(`presence.room_persons`,e)}
        <rs-info-icon .text=${A(`presence.persons_info`,e)}></rs-info-icon>
      </h4>
      <div class="rows">
        ${t.length?t.map(e=>this._renderAssigned(e)):x`<p class="note">${A(this._allCountKey(),e)}</p>`}
        ${n.length?x`<p class="group-sub">
                  ${A(t.length?`presence.others`:`presence.only_some`,e)}
                </p>
                ${n.map(n=>x`<rs-list-row
                      clickable
                      plain-icon
                      icon="mdi:plus"
                      .heading=${this._name(n)}
                      .secondary=${A(t.length?`detail.devices.add_suggestion`:`presence.only_this`,e)}
                      .value=${this._state(n).text}
                      @row-click=${()=>this._setPersons([...t,n])}
                    ></rs-list-row>`)}`:C}
      </div>
    </div>`}_allCountKey(){return this.awayAction===`off`?`presence.room_none_assigned_off`:`presence.room_none_assigned`}_renderAssigned(e){let t=this.language,n=this._name(e),r=this._isMissing(e),i=this._state(e);return x`<rs-list-row
      .icon=${r?`mdi:alert-circle-outline`:`mdi:account`}
      .variant=${r?`warn`:`default`}
      .iconColor=${!r&&i.home?`var(--rs-ok)`:``}
      .heading=${n}
      .secondary=${r?A(`presence.missing_entity_hint`,t):``}
      .value=${r?``:i.text}
    >
      <rs-icon-button
        slot="end"
        size="sm"
        icon="mdi:close"
        .label=${A(`common.remove_named`,t,{name:n})}
        @click=${()=>this._setPersons(this.selectedPresencePersons.filter(t=>t!==e))}
      ></rs-icon-button>
    </rs-list-row>`}_renderViewMode(){let e=this.language,t=this._inactiveReason();if(t||this.ignorePresence||this.selectedPresencePersons.length===0){let n=t?`presence.room_inactive`:this.ignorePresence?`presence.ignore_toggle`:`detail.presence.global`,r=t||A(this.ignorePresence?`presence.tile_ignored`:this._allCountKey(),e);return x`<rs-list-row
        clickable
        chevron
        icon=${t||this.ignorePresence?`mdi:home-off-outline`:`mdi:home-account`}
        .heading=${A(n,e)}
        .secondary=${r}
        @row-click=${this._fireEdit}
      ></rs-list-row>`}return this.selectedPresencePersons.map(t=>{let n=this._isMissing(t),r=this._state(t);return x`<rs-list-row
        clickable
        chevron
        icon=${n?`mdi:alert-circle-outline`:`mdi:account`}
        .variant=${n?`warn`:`default`}
        .iconColor=${!n&&r.home?`var(--rs-ok)`:``}
        .heading=${this._name(t)}
        .secondary=${n?A(`presence.missing_entity_hint`,e):``}
        .value=${n?``:r.text}
        @row-click=${this._fireEdit}
      ></rs-list-row>`})}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_onSettingsClick(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this.dispatchEvent(new CustomEvent(`open-settings`,{detail:{category:`presence`},bubbles:!0,composed:!0})))}_onIgnoreToggle(e){this.dispatchEvent(new CustomEvent(`ignore-presence-changed`,{detail:e.detail,bubbles:!0,composed:!0}))}_setPersons(e){this._focusPersons=!0,this.dispatchEvent(new CustomEvent(`presence-persons-changed`,{detail:e,bubbles:!0,composed:!0}))}};R([D({attribute:!1})],ma.prototype,`hass`,void 0),R([D({type:Boolean})],ma.prototype,`presenceEnabled`,void 0),R([D({attribute:!1})],ma.prototype,`presencePersons`,void 0),R([D({attribute:!1})],ma.prototype,`selectedPresencePersons`,void 0),R([D({type:Boolean})],ma.prototype,`ignorePresence`,void 0),R([D({type:Boolean})],ma.prototype,`editing`,void 0),R([D({type:String})],ma.prototype,`awayAction`,void 0),R([D()],ma.prototype,`language`,void 0),ma=R([E(`rs-presence-section`)],ma),T(),k(),z();var ha=class extends Qn{constructor(...e){super(...e),this.schedules=[],this.roomName=``,this._creating=!1,this._kind=`cover`}static{this.styles=[L,Qn.sharedStyles,$n,l`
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
    `]}render(){let e=this.hass.language,t=this.schedules.length,n=new Set(this.schedules.map(e=>e.entity_id));return x`
      ${t>0?x`<div class="entries">
              ${this.schedules.map((e,n)=>this._renderEntry(e,n,t))}
            </div>`:C}
      ${qr(this.hass)?this._renderCreate():C}
      ${this._renderAddRow(A(`covers.add_schedule`,e),this._getAvailableEntities(n),e=>this._addSchedule(e))}
      ${this._renderSelectorSection(t,A(`covers.schedule_selector`,e),A(`covers.schedule_selector_hint`,e),A(`covers.schedule_selector_warning`,e),e=>this._emitSelectorChanged(e))}
    `}_renderEntry(e,t,n){let r=this.hass.language,i=this._getScheduleState(t,n),a=this._getFriendlyName(e.entity_id),o=e.mode??`force`,s=o===`force`?this._getBlockPosition(e.entity_id):null,c=[n>=2?`#${t+1}`:``,this._statusText(i,r),s===null?``:N(s),this._usage(e.entity_id)].filter(Boolean).join(` · `);return x`<div>
      <rs-list-row
        class=${i}
        clickable
        chevron
        icon="mdi:calendar-clock"
        icon-label=${A(`detail.more_info`,r)}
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
        .options=${[{value:`force`,label:A(`covers.schedule_mode_force`,r)},{value:`gate`,label:A(`covers.schedule_mode_gate`,r)}]}
        .value=${o}
        @value-changed=${e=>this._updateMode(t,e.detail.value)}
      ></rs-segmented>
    </div>`}_getBlockPosition(e){let t=this.hass?.states?.[e];if(!t||t.state!==`on`)return null;let n=t.attributes?.position;return n!=null&&Number.isFinite(Number(n))?Number(n):null}_statusText(e,t){return A(e===`active`?`covers.schedule_state_active`:e===`unreachable`?`covers.schedule_state_unreachable`:`covers.schedule_state_inactive`,t)}_renderCreate(){let e=this.hass.language;return this._creating?x`<rs-schedule-create
      .hass=${this.hass}
      kind="cover"
      .defaultName=${A(`covers.schedule_default_name`,e,{room:this.roomName})}
      @create-cancelled=${()=>this._creating=!1}
      @schedule-created=${e=>{this._creating=!1,this._addSchedule(e.detail.entityId),this._openEditor(e.detail.entityId)}}
    ></rs-schedule-create>`:x`<rs-list-row
        class="create-row"
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`schedule_editor.create`,e)}
        @row-click=${()=>this._creating=!0}
      ></rs-list-row>`}_openEditor(e){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e,kind:`cover`},bubbles:!0,composed:!0}))}_addSchedule(e){this._emitSchedules([...this.schedules,{entity_id:e,mode:`force`}])}_removeSchedule(e){this._emitSchedules(this.schedules.filter((t,n)=>n!==e))}_moveSchedule(e,t){let n=e+t;if(n<0||n>=this.schedules.length)return;let r=[...this.schedules];[r[e],r[n]]=[r[n],r[e]],this._emitSchedules(r)}_updateMode(e,t){let n=this.schedules.map((n,r)=>r===e?{...n,mode:t}:n);this._emitSchedules(n)}_emitSchedules(e){this.dispatchEvent(new CustomEvent(`cover-schedules-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}_emitSelectorChanged(e){this.dispatchEvent(new CustomEvent(`cover-schedule-selector-changed`,{detail:{value:e},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],ha.prototype,`schedules`,void 0),R([D({type:String})],ha.prototype,`roomName`,void 0),R([O()],ha.prototype,`_creating`,void 0),ha=R([E(`rs-cover-schedule`)],ha),T(),k(),z();var ga,_a=`any`,G=class extends w{static{ga=this}constructor(...e){super(...e),this.selectedCovers=new Set,this.editing=!1,this.rooms={},this.autoEnabled=!1,this.deployThreshold=1.5,this.minPosition=0,this.overrideMinutes=60,this.autoPaused=!1,this.overrideUntil=null,this.coverSchedules=[],this.coverScheduleSelectorEntity=``,this.activeCoverScheduleIndex=-1,this.nightClose=!1,this.nightPosition=0,this.snapDeploy=!1,this.forcedReason=``,this.coverReason=``,this.windowHold=!1,this.hasWindowSensors=!1,this.coverOrientations={},this.nightCloseElevation=0,this.nightCloseOffsetMinutes=0,this.outdoorMinTemp=10,this.coverMinPositions={},this._pickerOpen=!1,this._entityFilter=e=>{let t=e.entity_id;return!t.startsWith(`cover.thermalaccountant_`)&&t.startsWith(`cover.`)&&!this.selectedCovers.has(t)}}static{this.styles=[L,$n,Ii,l`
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
    `]}render(){let e=this.hass.language;return this.editing?this._renderEdit(e):this._renderView(e)}_renderView(e){let t=[...this.selectedCovers];if(t.length===0)return x`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`detail.covers.add`,e)}
        .secondary=${A(`covers.no_covers`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>`;let n=``;if(this.coverReason===`window_hold`)n=A(`covers.window_hold_active`,e);else if(this.forcedReason===`schedule_active`)n=A(`covers.schedule_active`,e);else if(this.forcedReason===`night_close`)n=A(`covers.night_close_active`,e);else if(this.autoEnabled&&!this.autoPaused){let r=t.map(e=>this.hass.states[e]?.attributes?.current_position).filter(e=>typeof e==`number`);r.length&&(n=A(r.some(e=>e<100)?`covers.shading_active`:`covers.no_shading`,e))}return x`
      ${t.map(t=>{let n=this.hass.states[t],r=n?.attributes?.friendly_name??t,i=n?.attributes?.current_position,a=this.coverOrientations[t],o=a===void 0?void 0:ga._DIRECTIONS.find(e=>e.deg===a),s=this.coverMinPositions[t],c=[o?A(o.longLabel,e):``,s!==void 0&&s>0?`${A(`covers.per_cover_min_short`,e)} ${N(s)}`:``].filter(Boolean);return x`<rs-list-row
          clickable
          chevron
          icon="mdi:blinds-horizontal"
          icon-label=${A(`detail.more_info`,e)}
          .heading=${r}
          .secondary=${c.join(` · `)}
          .value=${i===void 0?``:N(i)}
          @row-click=${this._fireEdit}
          @icon-click=${()=>Kn(this,t)}
        ></rs-list-row>`})}
      ${this.autoPaused?x`<rs-list-row
              variant="warn"
              icon="mdi:hand-back-right"
              .heading=${this.overrideUntil?`${A(`covers.auto_paused_until`,e)} ${Vt(this.overrideUntil)}`:A(`covers.auto_paused`,e)}
            >
              <ha-button slot="end" @click=${this._onResumeAuto}
                >${A(`covers.resume_auto`,e)}</ha-button
              >
            </rs-list-row>`:C}
      <rs-list-row
        clickable
        chevron
        icon=${this.autoEnabled?`mdi:sun-angle-outline`:`mdi:sun-off-outline`}
        .heading=${A(`covers.auto_control`,e)}
        .secondary=${n}
        .value=${A(this.autoEnabled?`detail.on`:`detail.off`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>
    `}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}_name(e){return this.hass.states[e]?.attributes?.friendly_name||e}_position(e){let t=this.hass.states[e]?.attributes?.current_position;return t===void 0?``:N(t)}_renderCover(e,t){let n=this.hass.language,r=this._name(e),i=this.coverOrientations[e];return x`<div class="cover">
      <rs-list-row
        single-line
        icon="mdi:blinds-horizontal"
        icon-label=${A(`detail.more_info`,n)}
        .heading=${r}
        .secondary=${[e,t?``:A(`devices.other_area`,n)].filter(Boolean).join(` · `)}
        .value=${this._position(e)}
        @icon-click=${()=>Kn(this,e)}
      >
        <rs-icon-button
          slot="end"
          size="sm"
          icon="mdi:close"
          .label=${A(`common.remove_named`,n,{name:r})}
          @click=${()=>this._onToggle(e,!1)}
        ></rs-icon-button>
      </rs-list-row>
      <div class="pair">
        <rs-field .info=${A(`covers.orientation_hint`,n)}>
          <ha-select
            .label=${A(`covers.orientation_group_title`,n)}
            .value=${i===void 0?_a:String(i)}
            .options=${[{value:_a,label:A(`covers.orientation_none`,n)},...ga._DIRECTIONS.map(e=>({value:String(e.deg),label:A(e.longLabel,n)}))]}
            fixedMenuPosition
            @selected=${t=>{let n=Gn(t),r=n===_a||n===``?void 0:Number(n);r!==i&&this._setOrientation(e,r)}}
            @closed=${e=>e.stopPropagation()}
          >
            <ha-list-item value=${_a}
              >${A(`covers.orientation_none`,n)}</ha-list-item
            >
            ${ga._DIRECTIONS.map(e=>x`<ha-list-item value=${String(e.deg)}
                  >${A(e.longLabel,n)}</ha-list-item
                >`)}
          </ha-select>
        </rs-field>
        <rs-number-field
          .label=${A(`covers.per_cover_min_position`,n)}
          .info=${A(`covers.per_cover_min_position_hint`,n)}
          .value=${this.coverMinPositions[e]??0}
          .min=${0}
          .max=${99}
          suffix="%"
          @value-changed=${t=>this._setMinPosition(e,t.detail.value)}
        ></rs-number-field>
      </div>
    </div>`}_renderPicker(){let e=this.hass.language,t=A(this.selectedCovers.size?`sensors.choose_other`:`sensors.choose`,e);return this._pickerOpen?x`<div class="picker">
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
        .label=${A(`common.close`,e)}
        @click=${()=>{this._pickerOpen=!1}}
      ></rs-icon-button>
    </div>`:x`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:magnify"
        .heading=${t}
        @row-click=${()=>{this._pickerOpen=!0,this.updateComplete.then(()=>{let e=this.renderRoot.querySelector(`ha-entity-picker`);typeof e?.open==`function`?e.open():e?.focus()})}}
      ></rs-list-row>`}_switchRow(e,t,n,r){let i=this.hass.language;return x`<rs-list-row
      switch
      wrap
      .heading=${A(t,i)}
      .checked=${r}
      @toggle-changed=${t=>this._emit(e,t.detail)}
    >
      <rs-info-icon slot="end" .text=${A(n,i)}></rs-info-icon>
    </rs-list-row>`}_renderEdit(e){let t=Nt(this.area.area_id,this.hass?.entities,this.hass?.devices).map(e=>e.entity_id).filter(e=>e.startsWith(`cover.`)&&!e.startsWith(`cover.thermalaccountant_`)),n=[...this.selectedCovers],r=t.filter(e=>!this.selectedCovers.has(e));return x`
      <section class="group">
        <div class="rows">
          ${n.map(e=>this._renderCover(e,t.includes(e)))}
          ${n.length?C:x`<p class="note">${A(`covers.no_covers`,e)}</p>`}
          ${r.map(t=>x`<rs-list-row
                clickable
                plain-icon
                icon="mdi:plus"
                .heading=${this._name(t)}
                .secondary=${A(`detail.devices.add_suggestion`,e)}
                .value=${this._position(t)}
                @row-click=${()=>this._onToggle(t,!0)}
              ></rs-list-row>`)}
          ${this._renderPicker()}
        </div>
      </section>
      ${n.length?this._renderAutomation(e):C}
    `}_renderAutomation(e){return x`
      <section class="group">
        ${this._switchRow(`covers_auto_enabled`,`covers.auto_control`,`covers.auto_control_hint`,this.autoEnabled)}
        ${this.autoEnabled&&(this.hasWindowSensors||this.windowHold)?this._switchRow(`covers_window_hold`,`covers.window_hold`,`covers.window_hold_hint`,this.windowHold):C}
      </section>
      ${this.autoEnabled?x`${this._renderScheduleGroup(e)} ${this._renderSolarGroup(e)}`:C}
    `}_renderScheduleGroup(e){return x`<section class="group">
      <h4 class="group-title">
        <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
        ${A(`covers.schedule_group_title`,e)}
        <rs-info-icon .text=${A(`covers.schedule_section_hint`,e)}></rs-info-icon>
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
      ${this.nightClose?x`<rs-number-field
                .label=${A(`covers.night_position`,e)}
                .info=${A(`covers.night_position_hint`,e)}
                .value=${this.nightPosition}
                .min=${0}
                .max=${100}
                suffix="%"
                @value-changed=${e=>this._emit(`covers_night_position`,e.detail.value)}
              ></rs-number-field>
              <div class="pair">
                <rs-number-field
                  .label=${A(`covers.night_close_elevation`,e)}
                  .info=${A(`covers.night_close_elevation_hint`,e)}
                  .value=${this.nightCloseElevation}
                  .min=${-18}
                  .max=${10}
                  suffix="°"
                  @value-changed=${e=>this._emit(`covers_night_close_elevation`,e.detail.value)}
                ></rs-number-field>
                <rs-number-field
                  .label=${A(`covers.night_close_offset`,e)}
                  .info=${A(`covers.night_close_offset_hint`,e)}
                  .value=${this.nightCloseOffsetMinutes}
                  .min=${-120}
                  .max=${120}
                  suffix="min"
                  @value-changed=${e=>this._emit(`covers_night_close_offset_minutes`,e.detail.value)}
                ></rs-number-field>
              </div>`:C}
    </section>`}_renderSolarGroup(e){return x`<section class="group">
      <h4 class="group-title">
        <ha-icon icon="mdi:white-balance-sunny" aria-hidden="true"></ha-icon>
        ${A(`covers.solar_group_title`,e)}
        <rs-info-icon .text=${A(`covers.info.solar_body`,e)}></rs-info-icon>
      </h4>
      <div class="pair">
        <rs-number-field
          .hass=${this.hass}
          kind="temperature-delta"
          .label=${A(`covers.deploy_threshold`,e)}
          .info=${A(`covers.deploy_threshold_hint`,e)}
          .value=${this.deployThreshold}
          .min=${.5}
          .max=${5}
          .step=${.1}
          @value-changed=${e=>this._emit(`covers_deploy_threshold`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${A(`covers.min_position`,e)}
          .info=${A(`covers.min_position_hint`,e)}
          .value=${this.minPosition}
          .min=${0}
          .max=${80}
          suffix="%"
          @value-changed=${e=>this._emit(`covers_min_position`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .label=${A(`covers.override_minutes`,e)}
          .info=${A(`covers.override_minutes_hint`,e)}
          .value=${this.overrideMinutes}
          .min=${0}
          .max=${480}
          suffix="min"
          @value-changed=${e=>this._emit(`covers_override_minutes`,e.detail.value)}
        ></rs-number-field>
        <rs-number-field
          .hass=${this.hass}
          kind="temperature"
          .label=${A(`covers.outdoor_min_temp`,e)}
          .info=${A(`covers.outdoor_min_temp_hint`,e)}
          .value=${this.outdoorMinTemp??10}
          .min=${0}
          .max=${35}
          .step=${1}
          @value-changed=${e=>this._emit(`covers_outdoor_min_temp`,e.detail.value)}
        ></rs-number-field>
      </div>
      ${this._switchRow(`covers_snap_deploy`,`covers.snap_deploy`,`covers.snap_deploy_hint`,this.snapDeploy)}
    </section>`}static{this._DIRECTIONS=[{shortLabel:`covers.orientation_N`,longLabel:`covers.orientation_N_full`,deg:0},{shortLabel:`covers.orientation_NE`,longLabel:`covers.orientation_NE_full`,deg:45},{shortLabel:`covers.orientation_E`,longLabel:`covers.orientation_E_full`,deg:90},{shortLabel:`covers.orientation_SE`,longLabel:`covers.orientation_SE_full`,deg:135},{shortLabel:`covers.orientation_S`,longLabel:`covers.orientation_S_full`,deg:180},{shortLabel:`covers.orientation_SW`,longLabel:`covers.orientation_SW_full`,deg:225},{shortLabel:`covers.orientation_W`,longLabel:`covers.orientation_W_full`,deg:270},{shortLabel:`covers.orientation_NW`,longLabel:`covers.orientation_NW_full`,deg:315}]}_setMinPosition(e,t){let n={...this.coverMinPositions};n[e]=t,this._emit(`cover_min_positions`,n)}_setOrientation(e,t){let n={...this.coverOrientations};t===void 0?delete n[e]:n[e]=t,this._emit(`cover_orientations`,n)}_onEntityPicked(e){e.stopPropagation();let t=e.detail.value;t&&(e.target.value=``,this._pickerOpen=!1,this._onToggle(t,!0))}_onToggle(e,t){this.dispatchEvent(new CustomEvent(`covers-toggle`,{detail:{entityId:e,checked:t},bubbles:!0,composed:!0}))}_onResumeAuto(){this.dispatchEvent(new CustomEvent(`cover-resume-auto`,{bubbles:!0,composed:!0}))}_emit(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}};R([D({attribute:!1})],G.prototype,`hass`,void 0),R([D({attribute:!1})],G.prototype,`area`,void 0),R([D({attribute:!1})],G.prototype,`selectedCovers`,void 0),R([D({type:Boolean})],G.prototype,`editing`,void 0),R([D({attribute:!1})],G.prototype,`rooms`,void 0),R([D({type:Boolean})],G.prototype,`autoEnabled`,void 0),R([D({type:Number})],G.prototype,`deployThreshold`,void 0),R([D({type:Number})],G.prototype,`minPosition`,void 0),R([D({type:Number})],G.prototype,`overrideMinutes`,void 0),R([D({type:Boolean})],G.prototype,`autoPaused`,void 0),R([D({type:Number})],G.prototype,`overrideUntil`,void 0),R([D({attribute:!1})],G.prototype,`coverSchedules`,void 0),R([D({type:String})],G.prototype,`coverScheduleSelectorEntity`,void 0),R([D({type:Number})],G.prototype,`activeCoverScheduleIndex`,void 0),R([D({type:Boolean})],G.prototype,`nightClose`,void 0),R([D({type:Number})],G.prototype,`nightPosition`,void 0),R([D({type:Boolean})],G.prototype,`snapDeploy`,void 0),R([D({type:String})],G.prototype,`forcedReason`,void 0),R([D({type:String})],G.prototype,`coverReason`,void 0),R([D({type:Boolean})],G.prototype,`windowHold`,void 0),R([D({type:Boolean})],G.prototype,`hasWindowSensors`,void 0),R([D({attribute:!1})],G.prototype,`coverOrientations`,void 0),R([D({type:Number})],G.prototype,`nightCloseElevation`,void 0),R([D({type:Number})],G.prototype,`nightCloseOffsetMinutes`,void 0),R([D({type:Number})],G.prototype,`outdoorMinTemp`,void 0),R([D({attribute:!1})],G.prototype,`coverMinPositions`,void 0),R([O()],G.prototype,`_pickerOpen`,void 0),G=ga=R([E(`rs-covers-section`)],G),T(),k(),z();var va=.3,ya=2,ba=class extends w{constructor(...e){super(...e),this.enabled=!1,this.primaryDelta=1.5,this.outdoorThreshold=5,this.acMinOutdoor=-15,this.editing=!1,this.priceAware=!1,this.priceConfigured=!1,this.outdoorTemp=void 0,this.climateMode=`auto`}static{this.styles=[L,Ii,l`
      :host {
        display: block;
        --rs-form-inline: var(--rs-space-4);
      }
    `]}_abs(e){return`${on(e,this.hass,0,1)}\u00a0${P(this.hass)}`}_delta(e){return`${M(I(e,this.hass),0,1)}\u00a0${P(this.hass)}`}_ruleText(){let e=this.hass.language;if(!this.enabled)return A(this.climateMode===`heat_only`?`heat_source.summary_disabled_heat_only`:`heat_source.summary_disabled`,e);let t=this.outdoorTemp===null?A(`heat_source.rule_gap`,e,{delta:this._delta(this.primaryDelta)}):A(`heat_source.rule_outdoor`,e,{temp:this._abs(this.outdoorThreshold)});return this.priceConfigured&&this.priceAware?`${A(`heat_source.price_aware_summary`,e)} · ${t}`:t}render(){let e=this.hass.language;if(!this.editing)return x`<rs-list-row
        clickable
        chevron
        icon="mdi:swap-horizontal"
        .heading=${A(`heat_source.toggle`,e)}
        .secondary=${this._ruleText()}
        .value=${A(this.enabled?`detail.on`:`detail.off`,e)}
        @row-click=${this._fireEdit}
      ></rs-list-row>`;let t=this.primaryDelta*ya+va;return x`
      <div class="group">
        <rs-list-row
          switch
          wrap
          .heading=${A(`heat_source.toggle`,e)}
          .secondary=${this._ruleText()}
          .checked=${this.enabled}
          @toggle-changed=${e=>this._emit(`heat_source_orchestration`,e.detail)}
        >
          <rs-info-icon slot="end" .text=${A(`heat_source.toggle_hint`,e)}></rs-info-icon>
        </rs-list-row>
      </div>
      ${this.enabled?x`<div class="group">
              <h4 class="group-title">${A(`heat_source.group_rules`,e)}</h4>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature"
                .label=${A(`heat_source.outdoor_threshold`,e)}
                .info=${A(`heat_source.outdoor_threshold_hint`,e)}
                .value=${this.outdoorThreshold}
                .min=${-20}
                .max=${25}
                .step=${1}
                @value-changed=${e=>this._emit(`heat_source_outdoor_threshold`,e.detail.value)}
              ></rs-number-field>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature-delta"
                .label=${A(`heat_source.primary_delta`,e)}
                .info=${A(`heat_source.primary_delta_hint`,e)}
                .hint=${A(`heat_source.both_from`,e,{delta:this._delta(t)})}
                .value=${this.primaryDelta}
                .min=${.5}
                .max=${5}
                .step=${.1}
                @value-changed=${e=>this._emit(`heat_source_primary_delta`,e.detail.value)}
              ></rs-number-field>
              <rs-number-field
                .hass=${this.hass}
                kind="temperature"
                .label=${A(`heat_source.ac_min_outdoor`,e)}
                .info=${A(`heat_source.ac_min_outdoor_hint`,e)}
                .value=${this.acMinOutdoor}
                .min=${-30}
                .max=${5}
                .step=${1}
                @value-changed=${e=>this._emit(`heat_source_ac_min_outdoor`,e.detail.value)}
              ></rs-number-field>
              ${this.priceConfigured?x`<rs-list-row
                      switch
                      wrap
                      .heading=${A(`heat_source.price_aware`,e)}
                      .checked=${this.priceAware}
                      @toggle-changed=${e=>this._emit(`heat_source_price_aware`,e.detail)}
                    >
                      <rs-info-icon
                        slot="end"
                        .text=${A(`heat_source.price_aware_hint`,e)}
                      ></rs-info-icon>
                    </rs-list-row>`:C}
            </div>`:C}
    `}_emit(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}};R([D({attribute:!1})],ba.prototype,`hass`,void 0),R([D({type:Boolean})],ba.prototype,`enabled`,void 0),R([D({type:Number})],ba.prototype,`primaryDelta`,void 0),R([D({type:Number})],ba.prototype,`outdoorThreshold`,void 0),R([D({type:Number})],ba.prototype,`acMinOutdoor`,void 0),R([D({type:Boolean})],ba.prototype,`editing`,void 0),R([D({type:Boolean})],ba.prototype,`priceAware`,void 0),R([D({type:Boolean})],ba.prototype,`priceConfigured`,void 0),R([D({attribute:!1})],ba.prototype,`outdoorTemp`,void 0),R([D({type:String})],ba.prototype,`climateMode`,void 0),ba=R([E(`rs-heat-source-section`)],ba),T(),k(),z();function xa(){return`b${Math.random().toString(36).slice(2,10)}`}var Sa=class extends w{constructor(...e){super(...e),this.areaId=``,this.editing=!1,this.boundaries=[],this._neighbors=[],this._configuredIds=new Set,this._mirrored=[],this._adding=!1,this._draft={id:``,kind:`opening`},this._newSectionName=``,this._creatingSection=!1,this._error=``}_fireEdit(e){e.stopPropagation(),this.dispatchEvent(new CustomEvent(`edit-click`,{bubbles:!0,composed:!0}))}static{this.styles=[L,Ii,l`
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
    `]}connectedCallback(){super.connectedCallback(),this._fetchNeighbors()}willUpdate(e){(e.has(`areaId`)&&this.areaId||e.has(`editing`)&&this.editing)&&this._fetchNeighbors()}async _fetchNeighbors(){if(this.hass)try{let e=await this.hass.callWS({type:`thermalaccountant/rooms/list`}),t=Array.isArray(e.rooms)?e.rooms.map(e=>[e.area_id??``,e]):Object.entries(e.rooms??{}),n=new Set,r=new Map;for(let[e,i]of t){let t=e||i.area_id||``;t&&(n.add(t),i.display_name&&r.set(t,i.display_name))}let i=[],a=this.hass.areas??{};for(let e of Object.values(a))e.area_id!==this.areaId&&i.push({id:e.area_id,name:r.get(e.area_id)||e.name||e.area_id,configured:n.has(e.area_id)});if(!Object.keys(a).length)for(let e of n)e!==this.areaId&&i.push({id:e,name:r.get(e)||e,configured:!0});i.sort((e,t)=>e.configured===t.configured?e.name.localeCompare(t.name):e.configured?-1:1),this._neighbors=i,this._configuredIds=n;let o=e.zone_graph?.rooms?.[this.areaId]??[];this._mirrored=o.filter(e=>e.mirrored&&e.other).map(e=>({other:e.other,declaredBy:e.declared_by||e.other,kind:e.kind===`door`?`door`:`opening`,state:e.state??``}))}catch{this._neighbors=[],this._mirrored=[]}}async _ensureConfigured(e){if(!e||this._configuredIds.has(e))return!0;try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e})}catch(e){return this._error=e?.message??String(e),this.requestUpdate(),!1}return this._configuredIds=new Set([...this._configuredIds,e]),this._neighbors=[...this._neighbors].sort((t,n)=>t.id===e?-1:+(n.id===e)),this._neighbors=this._neighbors.map(t=>t.id===e?{...t,configured:!0}:t),!0}async _pickNeighbor(e,t,n){if(n&&e===`new`){this._creatingSection=!0,this.requestUpdate();return}this._error=``;let r=e;r&&!await this._ensureConfigured(r)?this.requestUpdate():t(r?{neighbor_area_id:r}:{neighbor_area_id:void 0})}async _createSection(){let e=this._newSectionName.trim();if(e)try{let t=Object.values(this.hass.areas??{}).find(t=>t.name.toLocaleLowerCase()===e.toLocaleLowerCase())?.area_id??``;if(!t){let n=await this.hass.callWS({type:`config/area_registry/create`,name:e});t=n.area_id,t&&!this._neighbors.some(e=>e.id===t)&&(this._neighbors=[...this._neighbors,{id:t,name:n.name||e,configured:!1}])}if(!t||!await this._ensureConfigured(t))return;this._creatingSection=!1,this._newSectionName=``,this._patchDraft({neighbor_area_id:t}),this._fetchNeighbors()}catch(e){this._error=e?.message??String(e),this.requestUpdate()}}_emit(e){this.dispatchEvent(new CustomEvent(`boundaries-changed`,{detail:{boundaries:e},bubbles:!0,composed:!0}))}_patch(e,t){this._emit(this.boundaries.map(n=>n.id===e.id?{...n,...t}:n))}_patchDraft(e){this._draft={...this._draft,...e},this.requestUpdate()}_remove(e){this._emit(this.boundaries.filter(t=>t.id!==e))}_startAdd(){this._draft={id:xa(),kind:`opening`,default_state:`closed`},this._error=``,this._adding=!0}async _saveDraft(){this._draft.neighbor_area_id?(this._emit([...this.boundaries,this._draft]),this._adding=!1,this._error=``):this._error=A(`detail.boundaries.err_no_neighbor`,this.hass.language)}_neighborById(e){return this._neighbors.find(t=>t.id===e)}_heading(e,t,n){let r=A(e===`door`?`detail.boundaries.kind_door`:`detail.boundaries.kind_opening`,n),i=this._neighborById(t)?.name??t;return`${r} ${A(`detail.boundaries.to`,n)} ${i}`}_doorStateNote(e,t){if(e.kind!==`door`)return``;if(!e.sensor_entity)return A(`detail.boundaries.state_default`,t,{state:A(`detail.boundaries.state_${e.default_state??`closed`}`,t)});let n=this.hass.states[e.sensor_entity]?.state;return A(n===`on`?`detail.boundaries.state_open`:n===`off`?`detail.boundaries.state_closed`:`detail.boundaries.state_unknown`,t)}_mirroredSecondary(e,t){let n=[];e.kind===`door`&&(e.state===`open`?n.push(A(`detail.boundaries.state_open`,t)):e.state===`closed`?n.push(A(`detail.boundaries.state_closed`,t)):e.state&&n.push(A(`detail.boundaries.state_unknown`,t)));let r=this._neighborById(e.declaredBy)?.name??e.declaredBy;return n.push(A(`detail.boundaries.declared_in`,t,{name:r})),n.join(` · `)}_kindIcon(e){return e===`door`?`mdi:door-open`:`mdi:transit-connection-horizontal`}render(){let e=this.hass.language;return this.editing?x`
      ${this._error&&!this._adding?x`<div class="error">${this._error}</div>`:C}
      ${this.boundaries.map(t=>this._renderEditorBlock(t,e))}
      ${this._mirrored.length?x`
              <p class="hint">${A(`detail.boundaries.mirrored_hint`,e)}</p>
              ${this._mirrored.map(t=>x`<div class="mirrored-block">
                    <div class="mirrored-head">${this._heading(t.kind,t.other,e)}</div>
                    <div>${this._mirroredSecondary(t,e)}</div>
                  </div>`)}
            `:C}
      ${this._adding?this._renderDraft(e):x`<div class="add-row">
              <ha-button appearance="outlined" @click=${this._startAdd}>
                ${A(`detail.boundaries.add`,e)}
              </ha-button>
            </div>`}
    `:this._renderView(e)}_renderAddRow(e){return x`<rs-list-row
      clickable
      chevron
      plain-icon
      variant="primary"
      icon="mdi:plus"
      .heading=${A(`detail.boundaries.add`,e)}
      .secondary=${A(this._mirrored.length?`detail.boundaries.add_hint`:`detail.boundaries.none`,e)}
      @row-click=${this._fireEdit}
    ></rs-list-row>`}_renderView(e){return!this.boundaries.length&&!this._mirrored.length?this._renderAddRow(e):x`
      ${this.boundaries.map(t=>x`<rs-list-row
            clickable
            chevron
            wrap
            icon=${this._kindIcon(t.kind)}
            .heading=${this._heading(t.kind,t.neighbor_area_id??``,e)}
            .secondary=${this._doorStateNote(t,e)}
            @row-click=${this._fireEdit}
          ></rs-list-row>`)}
      ${this._mirrored.map(t=>x`<rs-list-row
            wrap
            icon=${this._kindIcon(t.kind)}
            .heading=${this._heading(t.kind,t.other,e)}
            .secondary=${this._mirroredSecondary(t,e)}
          ></rs-list-row>`)}
      ${this.boundaries.length?C:this._renderAddRow(e)}
    `}_blockTitle(e,t){return e.neighbor_area_id?this._heading(e.kind,e.neighbor_area_id,t):A(`detail.boundaries.new_connection`,t)}_renderEditorBlock(e,t){return x`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(e,t)}</h4>
        <rs-icon-button
          size="sm"
          icon="mdi:trash-can-outline"
          label=${A(`detail.boundaries.delete`,t)}
          @click=${()=>this._remove(e.id)}
        ></rs-icon-button>
      </div>
      ${this._renderBoundaryFields(e,t,t=>this._patch(e,t),!1)}
    </div>`}_renderDraft(e){return x`<div class="boundary-block">
      <div class="boundary-head">
        <h4 class="boundary-title">${this._blockTitle(this._draft,e)}</h4>
      </div>
      <div class="hint">${A(`detail.boundaries.add_hint`,e)}</div>
      ${this._renderBoundaryFields(this._draft,e,e=>this._patchDraft(e),!0)}
      ${this._error?x`<div class="error">${this._error}</div>`:C}
      <div class="draft-actions">
        <ha-button @click=${()=>void this._saveDraft()}>
          ${A(`detail.boundaries.save`,e)}
        </ha-button>
        <ha-button appearance="plain" @click=${()=>this._adding=!1}>
          ${A(`detail.boundaries.cancel`,e)}
        </ha-button>
      </div>
    </div>`}_takenIds(e){let t=new Set(this.boundaries.filter(t=>t.id!==e&&t.neighbor_area_id).map(e=>e.neighbor_area_id));for(let e of this._mirrored)t.add(e.other);return t}_renderBoundaryFields(e,t,n,r){let i=e.neighbor_area_id??``,a=this._takenIds(r?void 0:e.id);a.delete(i);let o=A(`card.not_set_up`,t);return x`<div class="boundary-fields">
      <rs-field .label=${A(`detail.boundaries.neighbor`,t)}>
        <select
          .value=${i}
          @change=${e=>void this._pickNeighbor(e.target.value,n,r)}
        >
          <option value="">-</option>
          ${this._neighbors.filter(e=>!a.has(e.id)).map(e=>x`<option value=${e.id} ?selected=${e.id===i}>
                  ${e.name}${e.configured?``:` (${o})`}
                </option>`)}
          ${r?x`<option value="new">${A(`detail.boundaries.new_section`,t)}</option>`:C}
        </select>
      </rs-field>
      ${r&&this._creatingSection?x`<div class="draft-actions">
              <input
                type="text"
                part="input"
                placeholder=${A(`detail.boundaries.section_name`,t)}
                .value=${this._newSectionName}
                @input=${e=>this._newSectionName=e.target.value}
              />
              <ha-button @click=${()=>void this._createSection()}>
                ${A(`detail.boundaries.create_section`,t)}
              </ha-button>
            </div>`:C}
      <rs-segmented
        wrap
        .label=${A(`detail.boundaries.kind`,t)}
        .options=${[{value:`opening`,label:A(`detail.boundaries.kind_opening`,t)},{value:`door`,label:A(`detail.boundaries.kind_door`,t)}]}
        .value=${e.kind}
        @value-changed=${e=>n({kind:e.detail.value})}
      ></rs-segmented>
      ${e.kind===`door`?x`
              <ha-entity-picker
                .hass=${this.hass}
                .includeDomains=${[`binary_sensor`]}
                .value=${e.sensor_entity??``}
                .label=${A(`detail.boundaries.sensor`,t)}
                @value-changed=${e=>n({sensor_entity:e.detail?.value??``})}
              ></ha-entity-picker>
              ${e.sensor_entity?C:x`<rs-segmented
                      wrap
                      .label=${A(`detail.boundaries.default_state`,t)}
                      .options=${[{value:`open`,label:A(`detail.boundaries.state_open`,t)},{value:`closed`,label:A(`detail.boundaries.state_closed`,t)}]}
                      .value=${e.default_state??`closed`}
                      @value-changed=${e=>n({default_state:e.detail.value})}
                    ></rs-segmented>`}
            `:C}
    </div>`}};R([D({attribute:!1})],Sa.prototype,`hass`,void 0),R([D({type:String})],Sa.prototype,`areaId`,void 0),R([D({type:Boolean})],Sa.prototype,`editing`,void 0),R([D({type:Array})],Sa.prototype,`boundaries`,void 0),R([O()],Sa.prototype,`_neighbors`,void 0),R([O()],Sa.prototype,`_configuredIds`,void 0),R([O()],Sa.prototype,`_mirrored`,void 0),R([O()],Sa.prototype,`_adding`,void 0),R([O()],Sa.prototype,`_draft`,void 0),R([O()],Sa.prototype,`_newSectionName`,void 0),R([O()],Sa.prototype,`_creatingSection`,void 0),R([O()],Sa.prototype,`_error`,void 0),Sa=R([E(`rs-boundaries-section`)],Sa),T(),k(),z();var Ca=class extends w{constructor(...e){super(...e),this.heading=``,this.aside=``,this.info=``,this.unclipped=!1}static{this.styles=[L,l`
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
    `]}render(){return this.heading?x`<ha-card>
      <div class="head">
        <h3>${this.heading}</h3>
        ${this.info?x`<rs-info-icon .text=${this.info}></rs-info-icon>`:C}
        <slot name="header-extras"></slot>
        <span class="grow"></span>
        ${this.aside?x`<span class="aside">${this.aside}</span>`:C}
        <slot name="header-end"></slot>
      </div>
      <slot></slot>
    </ha-card>`:x`<ha-card class="headless"><slot></slot></ha-card>`}};R([D({type:String})],Ca.prototype,`heading`,void 0),R([D({type:String})],Ca.prototype,`aside`,void 0),R([D({type:String})],Ca.prototype,`info`,void 0),R([D({type:Boolean,reflect:!0})],Ca.prototype,`unclipped`,void 0),Ca=R([E(`rs-list-card`)],Ca);var wa={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ta=e=>(...t)=>({_$litDirective$:e,values:t}),Ea=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};qe();var Da=class extends Ea{constructor(e){if(super(e),this.it=C,e.type!==wa.CHILD)throw Error(this.constructor.directiveName+`() can only be used in child bindings`)}render(e){if(e===C||e==null)return this._t=void 0,this.it=e;if(e===Me)return e;if(typeof e!=`string`)throw Error(this.constructor.directiveName+`() called with a non-string value`);if(e===this.it)return this._t;this.it=e;let t=[e];return t.raw=t,this._t={_$litType$:this.constructor.resultType,strings:t,values:[]}}};Da.directiveName=`unsafeHTML`,Da.resultType=1;var Oa=Ta(Da);T();var ka=l`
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
`;function Aa(e){return x`<div slot="info">
    <p><strong>${A(`schedule.help_temps_title`,e)}</strong></p>
    <p>${A(`schedule.help_temps`,e)}</p>
    <ol style="margin: 4px 0 0 0; padding-left: 20px; line-height: 1.8">
      <li>${Oa(A(`schedule.help_temps_1`,e))}</li>
      <li>${Oa(A(`schedule.help_temps_2`,e))}</li>
      <li>${Oa(A(`schedule.help_temps_3`,e))}</li>
      <li>${Oa(A(`schedule.help_temps_4`,e))}</li>
    </ol>
    <p>${A(`schedule.help_temps_adjust`,e)}</p>
  </div>`}function ja(e){return x`<div slot="info">
    <p>${A(`detail.price.info`,e)}</p>
  </div>`}function Ma(e){return x`<div slot="info">
    <p><strong>${A(`schedule.help_block_title`,e)}</strong></p>
    <p>${Oa(A(`schedule.help_block`,e))}</p>
    <div class="yaml-block">
      ${Oa(`<span class="yaml-key">schedule</span>:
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
    <p style="margin-top: 8px">${Oa(A(`schedule.help_block_note`,e))}</p>
    <p style="margin-top: 12px">
      <strong>${A(`schedule.help_split_title`,e)}</strong>
    </p>
    <p>${Oa(A(`schedule.help_split`,e))}</p>
    <div class="yaml-block">
      ${Oa(`- <span class="yaml-key">from</span>: <span class="yaml-value">"06:00:00"</span>
  <span class="yaml-key">to</span>: <span class="yaml-value">"08:00:00"</span>
  <span class="yaml-key">data</span>:
    <span class="yaml-key">heat_temperature</span>: <span class="yaml-value">21</span>
    <span class="yaml-key">cool_temperature</span>: <span class="yaml-value">24</span>`)}
    </div>
    <p style="margin-top: 8px">${Oa(A(`schedule.help_split_note`,e))}</p>
    <p style="margin-top: 12px">
      <strong>${A(`schedule.help_multi_title`,e)}</strong>
    </p>
    <p>${Oa(A(`schedule.help_multi`,e))}</p>
  </div>`}function Na(e){return x`<div slot="info">
    <p>${A(`devices.info.intro`,e)}</p>
  </div>`}function Pa(e){return x`<div slot="info">
    <p>${A(`sensors.help`,e)}</p>
  </div>`}function Fa(e){return x`<div slot="info">
    <b>${A(`presence.room_help_header`,e)}</b><br />
    ${A(`presence.room_help_body`,e)}
    <br /><br />
    <b>${A(`presence.help_ignore_title`,e)}</b><br />
    ${A(`presence.help_ignore_body`,e)}
  </div>`}function Ia(e){return x`<div slot="info">
    <b>${A(`covers.info.selection_title`,e)}</b><br />
    ${A(`covers.info.selection_body`,e)}
    <br /><br />
    <b>${A(`covers.info.schedule_title`,e)}</b><br />
    ${A(`covers.info.schedule_body`,e)}
    <div class="yaml-block">
      ${Oa(`<span class="yaml-key">schedule</span>:
  <span class="yaml-key">cover_evening</span>:
    <span class="yaml-key">name</span>: <span class="yaml-value">Cover Evening</span>
    <span class="yaml-key">monday</span>:
      - <span class="yaml-key">from</span>: <span class="yaml-value">"20:00:00"</span>
        <span class="yaml-key">to</span>: <span class="yaml-value">"24:00:00"</span>
        <span class="yaml-key">data</span>:
          <span class="yaml-key">position</span>: <span class="yaml-value">10</span>`)}
    </div>
    <b>${A(`covers.info.solar_title`,e)}</b><br />
    ${A(`covers.info.solar_body`,e)}
    <br /><br />
    <b>${A(`covers.info.night_title`,e)}</b><br />
    ${A(`covers.info.night_body`,e)}
    <br /><br />
    <b>${A(`covers.info.override_title`,e)}</b><br />
    ${A(`covers.info.override_body`,e)}
    <br /><br />
    <b>${A(`covers.info.priority_title`,e)}</b><br />
    ${A(`covers.info.priority_body`,e)}
    <br /><br />
    <b>${A(`covers.info.entities_title`,e)}</b><br />
    ${A(`covers.info.entities_body`,e)}
  </div>`}function La(e){return x`<div slot="info">
    <p>${A(`detail.boundaries.help_body`,e)}</p>
  </div>`}function Ra(e){return x`<div slot="info">
    <b>${A(`heat_source.help_title`,e)}</b><br />
    ${A(`heat_source.help_body`,e)}
  </div>`}T(),k(),z();var K=(e,t)=>({prop:e,read:t}),za=(e,t)=>({prop:e,read:t,toState:e=>new Set(e),toPayload:e=>[...e]});function Ba(e){return e.devices?.length?[...e.devices]:[...(e.thermostats??[]).map(t=>({entity_id:t,type:`trv`,role:`auto`,heating_system_type:e.heating_system_type??``})),...(e.acs??[]).map(e=>({entity_id:e,type:`ac`,role:`auto`}))]}var Va=[[`devices`,K(`_devices`,e=>e?Ba(e):[])],[`temperature_sensor`,K(`_selectedTempSensor`,e=>e?.temperature_sensor??``)],[`humidity_sensor`,K(`_selectedHumiditySensor`,e=>e?.humidity_sensor??``)],[`occupancy_sensors`,za(`_selectedOccupancySensors`,e=>e?.occupancy_sensors??[])],[`occupancy_eco_enabled`,K(`_occupancyEcoEnabled`,e=>e?.occupancy_eco_enabled??!1)],[`occupancy_eco_delay`,K(`_occupancyEcoDelay`,e=>e?.occupancy_eco_delay??15)],[`occupancy_manual_enabled`,K(`_occupancyManualEnabled`,e=>e?.occupancy_manual_enabled??!1)],[`occupancy_manual_resume_delay`,K(`_occupancyManualResumeDelay`,e=>e?.occupancy_manual_resume_delay??15)],[`co2_sensor`,K(`_co2Sensor`,e=>e?.co2_sensor??``)],[`backup_temperature_sensors`,K(`_backupTempSensors`,e=>e?.backup_temperature_sensors??[])],[`sensor_calibration`,K(`_sensorCalibration`,e=>e?.sensor_calibration??{})],[`sensor_calibrate_from`,K(`_sensorCalibrateFrom`,e=>e?.sensor_calibrate_from??{})],[`sensor_auto_calibrate`,K(`_sensorAutoCalibrate`,e=>e?.sensor_auto_calibrate??!0)],[`sensor_frozen_check`,K(`_sensorFrozenCheck`,e=>e?.sensor_frozen_check??null)],[`backup_humidity_sensors`,K(`_backupHumiditySensors`,e=>e?.backup_humidity_sensors??[])],[`backup_co2_sensors`,K(`_backupCo2Sensors`,e=>e?.backup_co2_sensors??[])],[`backup_voc_sensors`,K(`_backupVocSensors`,e=>e?.backup_voc_sensors??[])],[`backup_ventilation_sensors`,K(`_backupVentilationSensors`,e=>e?.backup_ventilation_sensors??[])],[`sensor_groups`,K(`_sensorGroups`,e=>e?.sensor_groups??{})],[`co2_threshold`,K(`_co2Threshold`,e=>e?.co2_threshold??1e3)],[`voc_sensor`,K(`_vocSensor`,e=>e?.voc_sensor??``)],[`voc_threshold`,K(`_vocThreshold`,e=>e?.voc_threshold??null)],[`ventilation_entity`,K(`_ventilationEntity`,e=>e?.ventilation_entity??``)],[`preheat_enabled`,K(`_preheatEnabled`,e=>e?.preheat_enabled??!0)],[`follow_device_setpoint`,K(`_followDeviceSetpoint`,e=>e?.follow_device_setpoint??!1)],[`device_override_hold_minutes`,K(`_deviceOverrideHoldMinutes`,e=>e?.device_override_hold_minutes??null)],[`price_shift`,K(`_priceShift`,e=>e?.price_shift??0)],[`tou_store_enabled`,K(`_touStoreEnabled`,e=>e?.tou_store_enabled??!1)],[`tou_overrides`,K(`_touOverrides`,e=>e?.tou_overrides??[])],[`tou_schedule_enabled`,K(`_touScheduleEnabled`,e=>e?.tou_schedule_enabled??!1)],[`tou_heat_min`,K(`_touHeatMin`,e=>e?.tou_heat_min??null)],[`tou_heat_max`,K(`_touHeatMax`,e=>e?.tou_heat_max??null)],[`tou_cool_min`,K(`_touCoolMin`,e=>e?.tou_cool_min??null)],[`tou_cool_max`,K(`_touCoolMax`,e=>e?.tou_cool_max??null)],[`tou_swing`,K(`_touSwing`,e=>e?.tou_swing??null)],[`window_sensors`,za(`_selectedWindowSensors`,e=>e?.window_sensors??[])],[`window_open_delay`,K(`_windowOpenDelay`,e=>e?.window_open_delay??0)],[`window_close_delay`,K(`_windowCloseDelay`,e=>e?.window_close_delay??0)],[`ancillary_sources`,K(`_ancillarySources`,e=>e?.ancillary_sources??[])],[`interior_boundaries`,K(`_boundaries`,e=>e?.interior_boundaries??[])],[`climate_mode`,K(`_climateMode`,e=>e?.climate_mode??`auto`)],[`schedules`,K(`_schedules`,e=>e?.schedules??[])],[`schedule_selector_entity`,K(`_scheduleSelectorEntity`,e=>e?.schedule_selector_entity??``)],[`comfort_heat`,K(`_comfortHeat`,e=>e?.comfort_heat??e?.comfort_temp??21)],[`comfort_cool`,K(`_comfortCool`,e=>e?.comfort_cool??24)],[`eco_heat`,K(`_ecoHeat`,e=>e?.eco_heat??e?.eco_temp??17)],[`eco_cool`,K(`_ecoCool`,e=>e?.eco_cool??27)],[`presence_persons`,{...K(`_selectedPresencePersons`,e=>e?.presence_persons??[]),toPayload:e=>e.filter(e=>e)}],[`display_name`,K(`_displayName`,e=>e?.display_name??``)],[`covers`,za(`_selectedCovers`,e=>e?.covers??[])],[`climate_control_enabled`,K(`_climateControlEnabled`,e=>e?.climate_control_enabled??!0)],[`covers_auto_enabled`,K(`_coversAutoEnabled`,e=>e?.covers_auto_enabled??!1)],[`covers_deploy_threshold`,K(`_coversDeployThreshold`,e=>e?.covers_deploy_threshold??1.5)],[`covers_min_position`,K(`_coversMinPosition`,e=>e?.covers_min_position??0)],[`covers_override_minutes`,K(`_coversOverrideMinutes`,e=>e?.covers_override_minutes??60)],[`cover_schedules`,K(`_coverSchedules`,e=>e?.cover_schedules??[])],[`cover_schedule_selector_entity`,K(`_coverScheduleSelectorEntity`,e=>e?.cover_schedule_selector_entity??``)],[`covers_night_close`,K(`_coversNightClose`,e=>e?.covers_night_close??!1)],[`covers_night_position`,K(`_coversNightPosition`,e=>e?.covers_night_position??0)],[`covers_snap_deploy`,K(`_coversSnapDeploy`,e=>e?.covers_snap_deploy??!1)],[`covers_window_hold`,K(`_coversWindowHold`,e=>e?.covers_window_hold??!1)],[`cover_orientations`,K(`_coverOrientations`,e=>e?.cover_orientations??{})],[`covers_night_close_elevation`,K(`_coversNightCloseElevation`,e=>e?.covers_night_close_elevation??0)],[`covers_night_close_offset_minutes`,K(`_coversNightCloseOffsetMinutes`,e=>e?.covers_night_close_offset_minutes??0)],[`covers_outdoor_min_temp`,K(`_coversOutdoorMinTemp`,e=>e?.covers_outdoor_min_temp??10)],[`cover_min_positions`,K(`_coverMinPositions`,e=>e?.cover_min_positions??{})],[`ignore_presence`,K(`_ignorePresence`,e=>e?.ignore_presence??!1)],[`is_outdoor`,K(`_isOutdoor`,e=>e?.is_outdoor??!1)],[`valve_protection_exclude`,za(`_valveProtectionExclude`,e=>e?.valve_protection_exclude??[])],[`heat_source_orchestration`,K(`_heatSourceOrchestration`,e=>e?.heat_source_orchestration??!1)],[`heat_source_primary_delta`,K(`_heatSourcePrimaryDelta`,e=>e?.heat_source_primary_delta??1.5)],[`heat_source_outdoor_threshold`,K(`_heatSourceOutdoorThreshold`,e=>e?.heat_source_outdoor_threshold??5)],[`heat_source_ac_min_outdoor`,K(`_heatSourceAcMinOutdoor`,e=>e?.heat_source_ac_min_outdoor??-15)],[`heat_source_price_aware`,K(`_heatSourcePriceAware`,e=>e?.heat_source_price_aware??!1)]],Ha=(e,t)=>JSON.stringify(e)===JSON.stringify(t),Ua=15e3,q=class extends w{constructor(...e){super(...e),this.config=null,this.rooms={},this.zoneTemps={},this.presenceEnabled=!1,this.priceConfigured=!1,this.touEnabled=!1,this.touRules=[],this.compressorGroups=[],this.touLimits=pt,this.extraTiers=[],this.presencePersons=[],this.climateControlActive=!0,this.sensorFrozenCheckEnabled=!1,this.sensorAutoCalibrateEnabled=!0,this.scheduleOffAction=`eco`,this.presenceAwayAction=`eco`,this.valveProtectionEnabled=!1,this.controlMode=`rhc`,this.coilDryEnabled=!1,this.coilDryMinutes=20,this.coilDryMode=`fan_only`,this.coilDryFanMode=`low`,this.outdoorTemp=null,this.vacationActive=!1,this.vacationUntil=null,this._devices=[],this._selectedTempSensor=``,this._selectedHumiditySensor=``,this._selectedOccupancySensors=new Set,this._occupancyEcoEnabled=!1,this._preheatEnabled=!0,this._followDeviceSetpoint=!1,this._deviceOverrideHoldMinutes=null,this._priceShift=0,this._touStoreEnabled=!1,this._touOverrides=[],this._touScheduleEnabled=!1,this._touHeatMin=null,this._touHeatMax=null,this._touCoolMin=null,this._touCoolMax=null,this._touSwing=null,this._heatSourcePriceAware=!1,this._occupancyEcoDelay=15,this._occupancyManualEnabled=!1,this._occupancyManualResumeDelay=15,this._co2Sensor=``,this._backupTempSensors=[],this._sensorCalibration={},this._sensorCalibrateFrom={},this._sensorAutoCalibrate=!0,this._sensorFrozenCheck=null,this._backupHumiditySensors=[],this._backupCo2Sensors=[],this._backupVocSensors=[],this._backupVentilationSensors=[],this._sensorGroups={},this._co2Threshold=yt,this._vocSensor=``,this._vocThreshold=null,this._ventilationEntity=``,this._selectedWindowSensors=new Set,this._windowOpenDelay=0,this._windowCloseDelay=0,this._ancillarySources=[],this._boundaries=[],this._climateMode=`auto`,this._schedules=[],this._scheduleSelectorEntity=``,this._comfortHeat=21,this._comfortCool=24,this._ecoHeat=17,this._ecoCool=27,this._error=``,this._dirty=!1,this._editing=null,this._selectedPresencePersons=[],this._displayName=``,this._selectedCovers=new Set,this._coversAutoEnabled=!1,this._coversDeployThreshold=1.5,this._coversMinPosition=0,this._coversOverrideMinutes=60,this._coverSchedules=[],this._coverScheduleSelectorEntity=``,this._coversNightClose=!1,this._coversNightPosition=0,this._coversSnapDeploy=!1,this._coversWindowHold=!1,this._coverOrientations={},this._coversNightCloseElevation=0,this._coversNightCloseOffsetMinutes=0,this._coversOutdoorMinTemp=10,this._coverMinPositions={},this._ignorePresence=!1,this._isOutdoor=!1,this._valveProtectionExclude=new Set,this._climateControlEnabled=!0,this._heatSourceOrchestration=!1,this._heatSourcePrimaryDelta=1.5,this._heatSourceOutdoorThreshold=5,this._heatSourceAcMinOutdoor=-15,this._optimisticCoverResume=!1,this._override=fn,this._focusDevice=``,this._confirmDelete=!1,this._deleting=!1,this._deleteError=``,this._prevAreaId=null,this._stored=null,this._storedArea=null,this._unconfirmed=new Map,this._openEdit=e=>t=>{t?.stopPropagation(),this._focusDevice=``,this._editing=e},this._closeEdit=()=>{if(this._editing===`rules`){let e=this.renderRoot.querySelector(`rs-edit-dialog rs-tou-rules`);if(e&&!e.flushPending())return}this._editing=null,this._focusDevice=``},this._onDeleteCancel=()=>{this._deleting||(this._confirmDelete=!1)}}static{this.styles=[L,ka,l`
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
    `]}connectedCallback(){super.connectedCallback(),this._initFromConfig()}disconnectedCallback(){super.disconnectedCallback(),this._flushSave()}willUpdate(){let e=this.config?.area_id??this.area?.area_id??null;this._prevAreaId&&e!==this._prevAreaId&&this._flushSave(this._prevAreaId)}updated(e){let t=this.config?.area_id??this.area?.area_id??null;t===this._prevAreaId?e.has(`config`)&&this.config&&(this._stored===null&&!this._dirty?this._initFromConfig():this._adoptFromConfig()):(this._initFromConfig(),this._prevAreaId=t),e.has(`config`)&&this._optimisticCoverResume&&!this.config?.live?.cover_auto_paused&&(this._optimisticCoverResume=!1)}_initFromConfig(){let e=Object.fromEntries(Va.map(([e,t])=>[e,t.read(this.config)]));this._applyFields(e),this._stored=this.config?e:null,this._storedArea=this.config?.area_id??this.area?.area_id??null,this._unconfirmed=new Map,this._dirty=!1}_adoptFromConfig(){let e=Object.fromEntries(Va.map(([e,t])=>[e,t.read(this.config)])),t={...this._stored??{}},n=this._localFields(),r={},i=Date.now();for(let[a,o]of Object.entries(e)){let e=this._unconfirmed.get(a);if(e){if(!Ha(o,e.value)&&i-e.at<Ua)continue;this._unconfirmed.delete(a)}!Ha(o,t[a])&&Ha(n[a],t[a])&&(r[a]=o),t[a]=o}this._applyFields(r),this._stored=t}_applyFields(e){let t=this;for(let[n,r]of Va)n in e&&(t[r.prop]=r.toState?r.toState(e[n]):e[n])}_localFields(){let e=this;return Object.fromEntries(Va.map(([t,n])=>{let r=e[n.prop];return[t,n.toPayload?n.toPayload(r):r]}))}_onScheduleEditClick(e){e.stopPropagation(),this._focusDevice=``,this._editing=e.detail?.part??`schedule`}_onDevicesEditClick(e){e.stopPropagation(),this._focusDevice=e.detail?.entityId??``,this._editing=`devices`}_onOverrideState(e){e.stopPropagation(),this._override=e.detail}_onOpenAnalytics(){this.dispatchEvent(new CustomEvent(`open-analytics`,{bubbles:!0,composed:!0}))}_onDeleteClick(){this._deleteError=``,this._confirmDelete=!0}async _onDeleteConfirm(){this._deleting=!0,this._deleteError=``;try{await this.hass.callWS({type:`thermalaccountant/rooms/delete`,area_id:this.area.area_id}),this._confirmDelete=!1,this.dispatchEvent(new CustomEvent(`room-deleted`,{bubbles:!0,composed:!0}))}catch(e){let t=this.hass.language;this._deleteError=V(e,A(`detail.delete_error`,t),t)}finally{this._deleting=!1}}render(){if(!this.area)return C;let e=this.hass.language,t=this._isOutdoor;return x`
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
            ${this.config&&!t?x`<rs-override-section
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
                  ></rs-override-section>`:C}
          </rs-room-hero>
          ${t?C:this._renderControlCard()}
        </div>
        <div class="col right">
          ${t?this._renderSensorsCard():this._renderSectionCards()}
          ${this._renderRoomCard()}
          ${this._error&&this._editing===null?x`<div class="error" role="alert">${this._error}</div>`:C}
        </div>
      </div>
      ${this._renderEditDialog()} ${this._renderDeleteDialog()}
    `}_renderControlCard(){let e=this.hass.language,t=Ni(this._devices,this.hass),n=[{value:`auto`,key:`mode.auto`,icon:`mdi:autorenew`,desc:!(this._devices.length>0)||t.heat&&t.cool?`mode.auto_desc`:t.heat?`mode.auto_desc_heat`:`mode.auto_desc_cool`,fits:!0},{value:`heat_only`,key:`mode.heat_only`,icon:`mdi:fire`,desc:t.mixed?`mode.heat_only_desc`:`mode.heat_only_desc_plain`,fits:Pi(`heat_only`,this._devices,t)},{value:`cool_only`,key:`mode.cool_only`,icon:`mdi:snowflake`,desc:this._devices.some(e=>e.type===`trv`)?`mode.cool_only_desc`:`mode.cool_only_desc_plain`,fits:Pi(`cool_only`,this._devices,t)},{value:`fan_only`,key:`mode.fan_only`,icon:`mdi:fan`,desc:`mode.fan_only_desc`,fits:Pi(`fan_only`,this._devices,t)},{value:`dry`,key:`mode.dry`,icon:`mdi:water-percent`,desc:`mode.dry_desc`,fits:Pi(`dry`,this._devices,t)},{value:`device_auto`,key:`mode.device_auto`,icon:`mdi:auto-mode`,desc:`mode.device_auto_desc`,fits:Pi(`device_auto`,this._devices,t)},{value:`off`,key:`mode.off`,icon:`mdi:power`,desc:`mode.off_desc`,fits:!0}],r=n.find(e=>e.value===this._climateMode)??n[0],i=n.filter(e=>e.fits||e.value===r.value),a=this.climateControlActive?A(this._climateControlEnabled?`detail.control.on`:`detail.control.off`,e):A(`card.control_off_global`,e);return x`<rs-list-card>
      <rs-list-row
        switch
        icon="mdi:power"
        .iconColor=${this._climateControlEnabled&&this.climateControlActive?`var(--primary-color)`:``}
        .heading=${A(`room.climate_control_toggle`,e)}
        .secondary=${a}
        .checked=${this._climateControlEnabled}
        @toggle-changed=${this._onClimateControlToggle}
      ></rs-list-row>
      <div class="mode">
        <div class="mode-label">${A(`room.section.climate_mode`,e)}</div>
        <rs-segmented
          text-wrap
          .label=${A(`room.section.climate_mode`,e)}
          .options=${i.map(t=>({value:t.value,label:A(t.key,e),icon:t.icon}))}
          .value=${this._climateMode}
          @value-changed=${this._onModeChanged}
        ></rs-segmented>
        <div class="mode-desc">
          ${A(r.fits?r.desc:`mode.unsupported`,e)}
        </div>
      </div>
    </rs-list-card>`}_renderSectionCards(){let e=this.hass.language,t=this.config?.live,n=this._devices.length;return x`
      <rs-list-card
        .heading=${A(`room.section.schedule`,e)}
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

      ${this.touEnabled?x`<rs-list-card
              .heading=${A(`tou.schedule_title`,e)}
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
            </rs-list-card>`:C}

      <rs-list-card
        .heading=${A(`room.section.devices`,e)}
        .aside=${n?A(n===1?`detail.devices.count_one`:`detail.devices.count`,e,{count:n}):``}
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
      ${this.presenceEnabled||this._selectedPresencePersons.length>0||this._ignorePresence?x`<rs-list-card
              .heading=${A(`room.section.presence`,e)}
              .info=${A(`presence.persons_info`,e)}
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
            </rs-list-card>`:C}

      <rs-list-card
        .heading=${A(`room.section.covers`,e)}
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

      ${this._selectedTempSensor&&this._climateMode!==`cool_only`&&this._devices.some(e=>e.type===`trv`)&&this._devices.some(e=>e.type===`ac`)?x`<rs-list-card
              .heading=${A(`room.section.heat_source`,e)}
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
            </rs-list-card>`:C}

      <rs-list-card
        .heading=${A(`room.section.boundaries`,e)}
        @edit-click=${this._openEdit(`boundaries`)}
      >
        <rs-boundaries-section
          .hass=${this.hass}
          .areaId=${this.area.area_id}
          .editing=${!1}
          .boundaries=${this._boundaries}
        ></rs-boundaries-section>
      </rs-list-card>
    `}_renderSensorsCard(){let e=this.hass.language;return x`<rs-list-card
      .heading=${A(`room.section.sensors`,e)}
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
        .heatingSystemType=${Mi(this._devices)}
        .language=${e}
      ></rs-sensor-section>
    </rs-list-card>`}_renderRoomCard(){let e=this.hass.language;return x`<rs-list-card>
      <rs-list-row
        switch
        icon="mdi:tree"
        .heading=${A(`room.outdoor_toggle`,e)}
        .secondary=${A(`room.outdoor_hint`,e)}
        .checked=${this._isOutdoor}
        @toggle-changed=${this._onOutdoorToggle}
      ></rs-list-row>
      ${this.config?x`<rs-list-row
                clickable
                chevron
                icon="mdi:chart-line"
                .heading=${A(`detail.analytics`,e)}
                .secondary=${A(this._isOutdoor?`detail.analytics_sub_outdoor`:`detail.analytics_sub`,e)}
                @row-click=${this._onOpenAnalytics}
              ></rs-list-row>
              <rs-list-row
                clickable
                variant="danger"
                icon="mdi:delete-outline"
                .heading=${A(`detail.delete`,e)}
                .secondary=${A(`detail.delete_sub`,e)}
                @row-click=${this._onDeleteClick}
              ></rs-list-row>`:C}
    </rs-list-card>`}_renderDeleteDialog(){if(!this._confirmDelete)return C;let e=this.hass.language,t=this.config?.display_name||this.area.name;return x`<rs-confirm-dialog
      open
      icon="mdi:delete-outline"
      .heading=${A(`detail.delete_title`,e)}
      .message=${A(`detail.delete_body`,e,{name:t})}
      .confirmLabel=${A(`detail.delete_confirm`,e)}
      .busy=${this._deleting}
      .error=${this._deleteError}
      @cancel=${this._onDeleteCancel}
      @confirm=${this._onDeleteConfirm}
    ></rs-confirm-dialog>`}_renderEditDialog(){if(this._editing===null)return C;let e=this.hass.language;switch(this._editing){case`schedule`:return x`<rs-edit-dialog
          open
          icon="mdi:calendar-clock"
          .heading=${A(`detail.schedule.dialog_schedule`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ma(e)}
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
        </rs-edit-dialog>`;case`temperatures`:return x`<rs-edit-dialog
          open
          icon="mdi:thermometer"
          .heading=${A(`detail.schedule.dialog_temps`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Aa(e)}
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
        </rs-edit-dialog>`;case`price`:return x`<rs-edit-dialog
          open
          icon="mdi:cash-clock"
          .heading=${A(`schedule.price_shift_label`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${ja(e)}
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
        </rs-edit-dialog>`;case`rules`:return x`<rs-edit-dialog
          open
          icon="mdi:bolt"
          .heading=${A(`tou.schedule_title`,e)}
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
        </rs-edit-dialog>`;case`devices`:return x`<rs-edit-dialog
          open
          icon="mdi:power-plug"
          .heading=${A(`room.section.devices`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Na(e)}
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
        </rs-edit-dialog>`;case`sensors`:return x`<rs-edit-dialog
          open
          icon="mdi:thermometer"
          .heading=${A(`room.section.sensors`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Pa(e)}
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
            .heatingSystemType=${Mi(this._devices)}
            .language=${this.hass.language}
            @sensor-changed=${this._onSensorChanged}
          ></rs-sensor-section>
        </rs-edit-dialog>`;case`presence`:return x`<rs-edit-dialog
          open
          icon="mdi:home-account"
          .heading=${A(`room.section.presence`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Fa(e)}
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
        </rs-edit-dialog>`;case`covers`:return x`<rs-edit-dialog
          open
          icon="mdi:blinds-horizontal"
          .heading=${A(`room.section.covers`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ia(e)}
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
        </rs-edit-dialog>`;case`boundaries`:return x`<rs-edit-dialog
          open
          icon="mdi:door-open"
          .heading=${A(`room.section.boundaries`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${La(e)}
          <rs-boundaries-section
            .hass=${this.hass}
            .areaId=${this.area.area_id}
            .editing=${!0}
            .boundaries=${this._boundaries}
            @boundaries-changed=${this._onBoundariesChanged}
          ></rs-boundaries-section>
        </rs-edit-dialog>`;case`heatSource`:return x`<rs-edit-dialog
          open
          icon="mdi:swap-horizontal"
          .heading=${A(`room.section.heat_source`,e)}
          hasInfo
          .error=${this._error}
          @rs-dialog-closed=${this._closeEdit}
        >
          ${Ra(e)}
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
        </rs-edit-dialog>`}}_onModeChanged(e){e.stopPropagation(),this._climateMode=e.detail.value,this._autoSave()}async _onOpenScheduleEditor(e){e.stopPropagation(),this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,await this._doSave()),this._editing=null,this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e.detail.entityId,areaId:this.area.area_id,kind:e.detail.kind??`climate`},bubbles:!0,composed:!0}))}_onSchedulesChanged(e){let t=this._schedules,n=e.detail.value;this._schedules=n,this._autoSave();let r=t.find(e=>!n.some(t=>t.entity_id===e.entity_id));if(r&&n.length<t.length){let e=this.hass.language,n=this.hass.states[r.entity_id]?.attributes?.friendly_name||r.entity_id;Qi(this,A(`schedule.removed`,e,{name:n}),e,this._undoAction({schedules:t},()=>this._schedules=t))}}_onScheduleSelectorChanged(e){this._scheduleSelectorEntity=e.detail.value,this._autoSave()}_onComfortHeatChanged(e){this._comfortHeat=e.detail.value,this._comfortCool<this._comfortHeat&&(this._comfortCool=this._comfortHeat),this._autoSave()}_onComfortCoolChanged(e){this._comfortCool=e.detail.value,this._comfortHeat>this._comfortCool&&(this._comfortHeat=this._comfortCool),this._autoSave()}_onEcoHeatChanged(e){this._ecoHeat=e.detail.value,this._ecoCool<this._ecoHeat&&(this._ecoCool=this._ecoHeat),this._autoSave()}_undoAction(e,t){let n=this.area.area_id;return()=>{this.isConnected&&this.area.area_id===n?(t(),this._autoSave()):this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:n,...e}).catch(e=>{console.error(`Undo failed:`,e)})}}_presenceActive(){return this.presenceEnabled&&!this._ignorePresence&&this.presencePersons.length>0}_preheatSides(){if(!this._schedules.length&&!(this._priceShift>0)||this.controlMode!==`rhc`||!this._selectedTempSensor)return``;let e=this._devices.some(e=>e.type===`ac`),t=this._heatSourceOrchestration&&e,n=this._climateMode!==`cool_only`&&(Mi(this._devices)!==`underfloor`||t),r=this._climateMode!==`heat_only`&&e;return n&&r?`both`:n?`heat`:r?`cool`:``}_onPreheatChanged(e){this._preheatEnabled=e.detail.value,this._autoSave()}_onPriceShiftChanged(e){this._priceShift=e.detail.value,this._autoSave()}_onBoundariesChanged(e){this._boundaries=e.detail.boundaries,this._autoSave()}_onTouStoreChanged(e){this._touStoreEnabled=e.detail.value,this._autoSave()}_onTouLimitChanged(e){let{key:t,value:n}=e.detail;t===`tou_heat_min`?this._touHeatMin=n:t===`tou_heat_max`?this._touHeatMax=n:t===`tou_cool_min`?this._touCoolMin=n:t===`tou_cool_max`?this._touCoolMax=n:t===`tou_swing`&&(this._touSwing=n),this._autoSave()}_touRoomLimits(){return{heat_min:this._touHeatMin,heat_max:this._touHeatMax,cool_min:this._touCoolMin,cool_max:this._touCoolMax,swing:this._touSwing}}_onTouSettingChanged(e){let{key:t,value:n}=e.detail;t===`tou_overrides`?this._touOverrides=n:t===`tou_schedule_enabled`&&(this._touScheduleEnabled=n),this._autoSave()}_onFollowDeviceSetpointChanged(e){this._followDeviceSetpoint=e.detail.value,this._autoSave()}_onHoldChanged(e){this._deviceOverrideHoldMinutes=e.detail.value,this._autoSave()}_onEcoCoolChanged(e){this._ecoCool=e.detail.value,this._ecoHeat>this._ecoCool&&(this._ecoHeat=this._ecoCool),this._autoSave()}_onDeviceChanged(e){let t=new Set(this._devices.map(e=>e.entity_id));this._devices=e.detail.devices;let n=new Set(this._devices.map(e=>e.entity_id));for(let e of t)if(!n.has(e)&&this._valveProtectionExclude.has(e)){let t=new Set(this._valveProtectionExclude);t.delete(e),this._valveProtectionExclude=t}for(let e of this._devices)if(e.type!==`trv`&&this._valveProtectionExclude.has(e.entity_id)){let t=new Set(this._valveProtectionExclude);t.delete(e.entity_id),this._valveProtectionExclude=t}this._autoSave()}_onCompressorGroupChanged(e){this.compressorGroups=e.detail.compressorGroups,B(this,`saving`),(async()=>{try{await this.hass.callWS({type:`thermalaccountant/settings/save`,compressor_groups:this.compressorGroups}),B(this,`saved`)}catch(e){let t=this.hass.language;this._error=V(e,A(`room.error_save_fallback`,t),t),B(this,`error`)}})()}_onSensorChanged(e){let{key:t,value:n}=e.detail;t===`temperature_sensor`?this._selectedTempSensor=n:t===`humidity_sensor`?this._selectedHumiditySensor=n:t===`occupancy_sensors`?this._selectedOccupancySensors=new Set(n):t===`occupancy_eco_enabled`?this._occupancyEcoEnabled=n:t===`occupancy_eco_delay`?this._occupancyEcoDelay=n:t===`occupancy_manual_enabled`?this._occupancyManualEnabled=n:t===`occupancy_manual_resume_delay`?this._occupancyManualResumeDelay=n:t===`co2_sensor`?this._co2Sensor=n:t===`co2_threshold`?this._co2Threshold=n:t===`voc_sensor`?this._vocSensor=n:t===`voc_threshold`?this._vocThreshold=n:t===`backup_temperature_sensors`?this._backupTempSensors=n:t===`sensor_calibration`?this._sensorCalibration=n:t===`sensor_calibrate_from`?this._sensorCalibrateFrom=n:t===`sensor_auto_calibrate`?this._sensorAutoCalibrate=n:t===`sensor_frozen_check`?this._sensorFrozenCheck=n:t===`backup_humidity_sensors`?this._backupHumiditySensors=n:t===`backup_co2_sensors`?this._backupCo2Sensors=n:t===`backup_voc_sensors`?this._backupVocSensors=n:t===`backup_ventilation_sensors`?this._backupVentilationSensors=n:t===`sensor_groups`?this._sensorGroups=n:t===`ventilation_entity`?this._ventilationEntity=n:t===`window_sensors`?this._selectedWindowSensors=new Set(n):t===`ancillary_sources`?this._ancillarySources=n:t===`window_open_delay`?this._windowOpenDelay=n:t===`window_close_delay`&&(this._windowCloseDelay=n),this._autoSave()}_onValveProtectionExcludeToggle(e){let{entityId:t,excluded:n}=e.detail,r=new Set(this._valveProtectionExclude);n?r.add(t):r.delete(t),this._valveProtectionExclude=r,this._autoSave()}_onPresencePersonsChanged(e){this._selectedPresencePersons=e.detail,this._autoSave()}_onIgnorePresenceChanged(e){this._ignorePresence=e.detail,this._autoSave()}_onCoversToggle(e){let{entityId:t,checked:n}=e.detail,r=new Set(this._selectedCovers);if(n)r.add(t);else{if(r.delete(t),t in this._coverOrientations){let e={...this._coverOrientations};delete e[t],this._coverOrientations=e}if(t in this._coverMinPositions){let e={...this._coverMinPositions};delete e[t],this._coverMinPositions=e}}this._selectedCovers=r,this._autoSave()}_onCoverSchedules(e){let t=this._coverSchedules;this._coverSchedules=e;let n=t.find(t=>!e.some(e=>e.entity_id===t.entity_id));if(!n||e.length>=t.length)return;let r=this.hass.language,i=this.hass.states[n.entity_id]?.attributes?.friendly_name||n.entity_id;Qi(this,A(`covers.schedule_removed`,r,{name:i}),r,this._undoAction({cover_schedules:t},()=>this._coverSchedules=t))}_onCoverSettingChanged(e){let{key:t,value:n}=e.detail;e.stopPropagation(),t===`covers_auto_enabled`?this._coversAutoEnabled=n:t===`covers_deploy_threshold`?this._coversDeployThreshold=n:t===`covers_min_position`?this._coversMinPosition=n:t===`covers_override_minutes`?this._coversOverrideMinutes=n:t===`cover_schedules`?this._onCoverSchedules(n):t===`cover_schedule_selector_entity`?this._coverScheduleSelectorEntity=n:t===`covers_night_close`?this._coversNightClose=n:t===`covers_night_position`?this._coversNightPosition=n:t===`covers_snap_deploy`?this._coversSnapDeploy=n:t===`covers_window_hold`?this._coversWindowHold=n:t===`cover_orientations`?this._coverOrientations=n:t===`covers_night_close_elevation`?this._coversNightCloseElevation=n:t===`covers_night_close_offset_minutes`?this._coversNightCloseOffsetMinutes=n:t===`covers_outdoor_min_temp`?this._coversOutdoorMinTemp=n:t===`cover_min_positions`&&(this._coverMinPositions=n),this._autoSave()}async _onCoverResumeAuto(){this._optimisticCoverResume=!0;try{await this.hass.callWS({type:`thermalaccountant/covers/clear_override`,area_id:this.area.area_id})}catch(e){this._optimisticCoverResume=!1;let t=this.hass.language;this._error=V(e,A(`room.error_save_fallback`,t),t)}}_onHeatSourceSettingChanged(e){let{key:t,value:n}=e.detail;e.stopPropagation(),t===`heat_source_orchestration`?this._heatSourceOrchestration=n:t===`heat_source_primary_delta`?this._heatSourcePrimaryDelta=n:t===`heat_source_outdoor_threshold`?this._heatSourceOutdoorThreshold=n:t===`heat_source_ac_min_outdoor`?this._heatSourceAcMinOutdoor=n:t===`heat_source_price_aware`&&(this._heatSourcePriceAware=n),this._autoSave()}_onClimateControlToggle(e){this._climateControlEnabled=e.detail,this._autoSave()}_onOutdoorToggle(e){this._isOutdoor=e.detail,this._autoSave()}_onDisplayNameChanged(e){this._displayName=e.detail.value,this._autoSave()}_autoSave(){this._dirty=!0,this._saveDebounce&&clearTimeout(this._saveDebounce),this._saveDebounce=setTimeout(()=>{this._saveDebounce=void 0,this._doSave()},500)}_flushSave(e){this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,this._doSave(e))}async _doSave(e=this.area.area_id){B(this,`saving`),this._error=``;try{let t=this._localFields(),n=this._stored,r=n?Object.fromEntries(Object.entries(t).filter(([e,t])=>!Ha(t,n[e]))):t;if(await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e,...r}),this._storedArea===e){this._stored={...this._stored??{},...r};let e=Date.now();for(let[t,n]of Object.entries(r))this._unconfirmed.set(t,{value:n,at:e})}this._dirty=!1,B(this,`saved`),this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}catch(e){let t=this.hass.language;this._error=V(e,A(`room.error_save_fallback`,t),t),B(this,`error`)}}};R([D({attribute:!1})],q.prototype,`area`,void 0),R([D({attribute:!1})],q.prototype,`config`,void 0),R([D({attribute:!1})],q.prototype,`rooms`,void 0),R([D({attribute:!1})],q.prototype,`zoneTemps`,void 0),R([D({attribute:!1})],q.prototype,`hass`,void 0),R([D({type:Boolean})],q.prototype,`presenceEnabled`,void 0),R([D({type:Boolean})],q.prototype,`priceConfigured`,void 0),R([D({type:Boolean})],q.prototype,`touEnabled`,void 0),R([D({type:Array})],q.prototype,`touRules`,void 0),R([D({type:Array})],q.prototype,`compressorGroups`,void 0),R([D({attribute:!1})],q.prototype,`touLimits`,void 0),R([D({type:Array})],q.prototype,`extraTiers`,void 0),R([D({attribute:!1})],q.prototype,`presencePersons`,void 0),R([D({type:Boolean})],q.prototype,`climateControlActive`,void 0),R([D({type:Boolean})],q.prototype,`sensorFrozenCheckEnabled`,void 0),R([D({type:Boolean})],q.prototype,`sensorAutoCalibrateEnabled`,void 0),R([D({type:String})],q.prototype,`scheduleOffAction`,void 0),R([D({type:String})],q.prototype,`presenceAwayAction`,void 0),R([D({type:Boolean})],q.prototype,`valveProtectionEnabled`,void 0),R([D({type:String})],q.prototype,`controlMode`,void 0),R([D({type:Boolean})],q.prototype,`coilDryEnabled`,void 0),R([D({type:Number})],q.prototype,`coilDryMinutes`,void 0),R([D({type:String})],q.prototype,`coilDryMode`,void 0),R([D({type:String})],q.prototype,`coilDryFanMode`,void 0),R([D({attribute:!1})],q.prototype,`outdoorTemp`,void 0),R([D({type:Boolean})],q.prototype,`vacationActive`,void 0),R([D({attribute:!1})],q.prototype,`vacationUntil`,void 0),R([O()],q.prototype,`_devices`,void 0),R([O()],q.prototype,`_selectedTempSensor`,void 0),R([O()],q.prototype,`_selectedHumiditySensor`,void 0),R([O()],q.prototype,`_selectedOccupancySensors`,void 0),R([O()],q.prototype,`_occupancyEcoEnabled`,void 0),R([O()],q.prototype,`_preheatEnabled`,void 0),R([O()],q.prototype,`_followDeviceSetpoint`,void 0),R([O()],q.prototype,`_deviceOverrideHoldMinutes`,void 0),R([O()],q.prototype,`_priceShift`,void 0),R([O()],q.prototype,`_touStoreEnabled`,void 0),R([O()],q.prototype,`_touOverrides`,void 0),R([O()],q.prototype,`_touScheduleEnabled`,void 0),R([O()],q.prototype,`_touHeatMin`,void 0),R([O()],q.prototype,`_touHeatMax`,void 0),R([O()],q.prototype,`_touCoolMin`,void 0),R([O()],q.prototype,`_touCoolMax`,void 0),R([O()],q.prototype,`_touSwing`,void 0),R([O()],q.prototype,`_heatSourcePriceAware`,void 0),R([O()],q.prototype,`_occupancyEcoDelay`,void 0),R([O()],q.prototype,`_occupancyManualEnabled`,void 0),R([O()],q.prototype,`_occupancyManualResumeDelay`,void 0),R([O()],q.prototype,`_co2Sensor`,void 0),R([O()],q.prototype,`_backupTempSensors`,void 0),R([O()],q.prototype,`_sensorCalibration`,void 0),R([O()],q.prototype,`_sensorCalibrateFrom`,void 0),R([O()],q.prototype,`_sensorAutoCalibrate`,void 0),R([O()],q.prototype,`_sensorFrozenCheck`,void 0),R([O()],q.prototype,`_backupHumiditySensors`,void 0),R([O()],q.prototype,`_backupCo2Sensors`,void 0),R([O()],q.prototype,`_backupVocSensors`,void 0),R([O()],q.prototype,`_backupVentilationSensors`,void 0),R([O()],q.prototype,`_sensorGroups`,void 0),R([O()],q.prototype,`_co2Threshold`,void 0),R([O()],q.prototype,`_vocSensor`,void 0),R([O()],q.prototype,`_vocThreshold`,void 0),R([O()],q.prototype,`_ventilationEntity`,void 0),R([O()],q.prototype,`_selectedWindowSensors`,void 0),R([O()],q.prototype,`_windowOpenDelay`,void 0),R([O()],q.prototype,`_windowCloseDelay`,void 0),R([O()],q.prototype,`_ancillarySources`,void 0),R([O()],q.prototype,`_boundaries`,void 0),R([O()],q.prototype,`_climateMode`,void 0),R([O()],q.prototype,`_schedules`,void 0),R([O()],q.prototype,`_scheduleSelectorEntity`,void 0),R([O()],q.prototype,`_comfortHeat`,void 0),R([O()],q.prototype,`_comfortCool`,void 0),R([O()],q.prototype,`_ecoHeat`,void 0),R([O()],q.prototype,`_ecoCool`,void 0),R([O()],q.prototype,`_error`,void 0),R([O()],q.prototype,`_dirty`,void 0),R([O()],q.prototype,`_editing`,void 0),R([O()],q.prototype,`_selectedPresencePersons`,void 0),R([O()],q.prototype,`_displayName`,void 0),R([O()],q.prototype,`_selectedCovers`,void 0),R([O()],q.prototype,`_coversAutoEnabled`,void 0),R([O()],q.prototype,`_coversDeployThreshold`,void 0),R([O()],q.prototype,`_coversMinPosition`,void 0),R([O()],q.prototype,`_coversOverrideMinutes`,void 0),R([O()],q.prototype,`_coverSchedules`,void 0),R([O()],q.prototype,`_coverScheduleSelectorEntity`,void 0),R([O()],q.prototype,`_coversNightClose`,void 0),R([O()],q.prototype,`_coversNightPosition`,void 0),R([O()],q.prototype,`_coversSnapDeploy`,void 0),R([O()],q.prototype,`_coversWindowHold`,void 0),R([O()],q.prototype,`_coverOrientations`,void 0),R([O()],q.prototype,`_coversNightCloseElevation`,void 0),R([O()],q.prototype,`_coversNightCloseOffsetMinutes`,void 0),R([O()],q.prototype,`_coversOutdoorMinTemp`,void 0),R([O()],q.prototype,`_coverMinPositions`,void 0),R([O()],q.prototype,`_ignorePresence`,void 0),R([O()],q.prototype,`_isOutdoor`,void 0),R([O()],q.prototype,`_valveProtectionExclude`,void 0),R([O()],q.prototype,`_climateControlEnabled`,void 0),R([O()],q.prototype,`_heatSourceOrchestration`,void 0),R([O()],q.prototype,`_heatSourcePrimaryDelta`,void 0),R([O()],q.prototype,`_heatSourceOutdoorThreshold`,void 0),R([O()],q.prototype,`_heatSourceAcMinOutdoor`,void 0),R([O()],q.prototype,`_optimisticCoverResume`,void 0),R([O()],q.prototype,`_override`,void 0),R([O()],q.prototype,`_focusDevice`,void 0),R([O()],q.prototype,`_confirmDelete`,void 0),R([O()],q.prototype,`_deleting`,void 0),R([O()],q.prototype,`_deleteError`,void 0),q=R([E(`rs-room-detail`)],q);var Wa=n({HaRadioPolyfill:()=>Ga}),Ga,Ka=t((()=>{T(),k(),z(),Ga=class extends w{constructor(...e){super(...e),this.checked=!1,this.disabled=!1,this.name=``,this.value=``}static{this.shadowRootOptions={mode:`open`,delegatesFocus:!0}}static{this.styles=l`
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
  `}render(){return x`
      <input
        type="radio"
        .checked=${this.checked}
        .value=${this.value}
        name=${this.name||void 0}
        ?disabled=${this.disabled}
        @change=${this._onChange}
      />
    `}_onChange(e){this.checked=e.target.checked,this.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}},R([D({type:Boolean,reflect:!0})],Ga.prototype,`checked`,void 0),R([D({type:Boolean,reflect:!0})],Ga.prototype,`disabled`,void 0),R([D({type:String})],Ga.prototype,`name`,void 0),R([D({type:String})],Ga.prototype,`value`,void 0)})),qa=n({HaTextfieldPolyfill:()=>Ja}),Ja,Ya=t((()=>{T(),k(),z(),Ja=class extends w{constructor(...e){super(...e),this.value=``,this.type=`text`,this.label=``,this.placeholder=``,this.suffix=``,this.prefix=``,this.helper=``,this.disabled=!1,this.required=!1,this.readOnly=!1,this.min=``,this.max=``,this.step=null,this.name=``,this.inputMode=``}static{this.shadowRootOptions={mode:`open`,delegatesFocus:!0}}static{this.styles=l`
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
  `}render(){return x`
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
        ${this.prefix?x`<span class="prefix" slot="start">${this.prefix}</span>`:C}
        ${this.suffix?x`<span class="suffix" slot="end">${this.suffix}</span>`:C}
      </ha-input>
    `}_sync(){this.value=this._haInput?.value??``}},R([D({type:String})],Ja.prototype,`value`,void 0),R([D({type:String})],Ja.prototype,`type`,void 0),R([D({type:String})],Ja.prototype,`label`,void 0),R([D({type:String})],Ja.prototype,`placeholder`,void 0),R([D({type:String})],Ja.prototype,`suffix`,void 0),R([D({type:String})],Ja.prototype,`prefix`,void 0),R([D({type:String})],Ja.prototype,`helper`,void 0),R([D({type:Boolean})],Ja.prototype,`disabled`,void 0),R([D({type:Boolean})],Ja.prototype,`required`,void 0),R([D({type:Boolean,reflect:!0,attribute:`readonly`})],Ja.prototype,`readOnly`,void 0),R([D()],Ja.prototype,`min`,void 0),R([D()],Ja.prototype,`max`,void 0),R([D()],Ja.prototype,`step`,void 0),R([D({type:String})],Ja.prototype,`name`,void 0),R([D({type:String,attribute:`inputmode`})],Ja.prototype,`inputMode`,void 0),R([ot(`ha-input`)],Ja.prototype,`_haInput`,void 0)})),Xa=async()=>{if(!customElements.get(`ha-radio`))try{let{HaRadioPolyfill:e}=await Promise.resolve().then(()=>(Ka(),Wa));customElements.get(`ha-radio`)||customElements.define(`ha-radio`,e)}catch(e){console.warn(`ThermalAccountant: ha-radio polyfill failed to load`,e)}if(!customElements.get(`ha-textfield`))try{let{HaTextfieldPolyfill:e}=await Promise.resolve().then(()=>(Ya(),qa));customElements.get(`ha-textfield`)||customElements.define(`ha-textfield`,e)}catch(e){console.warn(`ThermalAccountant: ha-textfield polyfill failed to load`,e)}if(customElements.get(`ha-entity-picker`)||await $a(),await customElements.whenDefined(`ha-card`),!customElements.get(`ha-date-range-picker`))try{await Qa(`history`),await Za(`ha-date-range-picker`,5e3)}catch{}if(!customElements.get(`ha-date-range-picker`))try{await(await window.loadCardHelpers()).createCardElement({type:`energy-date-selection`,entities:[]}),await Za(`ha-date-range-picker`,5e3)}catch{}if(!customElements.get(`ha-chart-base`))try{await(await window.loadCardHelpers()).createCardElement({type:`statistics-graph`,entities:[]}),await Za(`ha-chart-base`,5e3)}catch{}},Za=(e,t)=>Promise.race([customElements.whenDefined(e),new Promise((e,n)=>setTimeout(n,t))]),Qa=async e=>{await customElements.whenDefined(`partial-panel-resolver`);let t=document.createElement(`partial-panel-resolver`);t.hass={panels:[{url_path:`tmp`,component_name:e}]},t._updateRoutes(),await t.routerOptions.routes.tmp.load()},$a=async()=>{if(customElements.get(`ha-selector`)||(await Qa(`config`),await customElements.whenDefined(`ha-panel-config`),await document.createElement(`ha-panel-config`).routerOptions.routes.automation.load()),!customElements.get(`ha-entity-picker`))try{await(await(await window.loadCardHelpers()).createCardElement({type:`entities`,entities:[]})).constructor.getConfigElement()}catch{}if(!customElements.get(`ha-entity-picker`))try{await Promise.race([customElements.whenDefined(`ha-selector`),new Promise((e,t)=>setTimeout(()=>t(Error(`timeout`)),1e4))]);let e=document.querySelector(`home-assistant`)?.hass,t=document.createElement(`div`);t.style.cssText=`position:fixed;left:-9999px;opacity:0;pointer-events:none`,document.body.appendChild(t);try{let n=document.createElement(`ha-selector`);n.hass=e,n.selector={entity:{}},t.appendChild(n),await Promise.race([customElements.whenDefined(`ha-entity-picker`),new Promise(e=>setTimeout(e,5e3))])}finally{t.remove()}}catch{}};function eo(e,t,n){if(!e?.areas)return[];let r=Object.values(e.areas).map(n=>{let r=Nt(n.area_id,e.entities,e.devices).filter(e=>!e.entity_id.substring(e.entity_id.indexOf(`.`)+1).startsWith(`thermalaccountant_`));return{area:n,config:t[n.area_id]??null,climateEntityCount:r.filter(e=>e.entity_id.startsWith(`climate.`)).length,tempSensorCount:r.filter(t=>t.entity_id.startsWith(`sensor.`)&&e.states[t.entity_id]?.attributes?.device_class===`temperature`).length}}),i=new Map(n.map((e,t)=>[e,t]));return r.sort((e,t)=>{let n=i.get(e.area.area_id),r=i.get(t.area.area_id);if(n!==void 0&&r!==void 0)return n-r;if(n!==void 0)return-1;if(r!==void 0)return 1;let a=e.config?2:+(e.climateEntityCount>0),o=t.config?2:+(t.climateEntityCount>0);if(a!==o)return o-a;let s=e=>e.config?.display_name||e.area.name;return s(e).localeCompare(s(t))}),r}function to(e){return!!e.floors&&Object.keys(e.floors).length>0}function no(e,t,n){if(!n||!to(t))return[{key:``,name:``,items:e}];let r=t.floors,i=t.language,a=new Map;for(let t of e){let e=t.area.floor_id??null;a.has(e)||a.set(e,[]),a.get(e).push(t)}return[...a.keys()].sort((e,t)=>{if(e===null)return 1;if(t===null)return-1;let n=r[e],i=r[t];return n?.level!=null&&i?.level!=null?i.level-n.level:n?.level==null?i?.level==null?(n?.name??``).localeCompare(i?.name??``):1:-1}).map(e=>({key:e,name:e===null?A(`panel.floor_other`,i):r[e]?.name??A(`panel.floor_other`,i),items:a.get(e)}))}function ro(e,t,n){return e.flatMap(e=>e.key===t?[...n]:e.items.map(e=>e.area.area_id))}var io=[{label:`settings.group.attention`,categories:[{id:`orphans`,icon:`mdi:home-remove-outline`,title:`settings.orphans_title`,intro:`settings.intro.orphans`}]},{label:`settings.group.operation`,categories:[{id:`general`,icon:`mdi:power`,title:`settings.general_title`,intro:`settings.intro.general`},{id:`vacation`,icon:`mdi:airplane`,title:`vacation.title`,intro:`settings.intro.vacation`},{id:`presence`,icon:`mdi:home-account`,title:`presence.title`,intro:`settings.intro.presence`}]},{label:`settings.group.control`,categories:[{id:`control`,icon:`mdi:tune-variant`,title:`settings.control_title`,intro:`settings.intro.control`},{id:`sensors`,icon:`mdi:thermometer`,title:`settings.sensors_title`,intro:`settings.intro.sensors`},{id:`price`,icon:`mdi:cash-clock`,title:`settings.tou_title`,intro:`settings.intro.tou`},{id:`learning`,icon:`mdi:brain`,title:`settings.learning_title`,intro:`settings.intro.learning`},{id:`model`,icon:`mdi:speedometer-medium`,title:`settings.model_title`,intro:`settings.intro.model`}]},{label:`settings.group.protection`,categories:[{id:`mold`,icon:`mdi:water-alert`,title:`mold.title`,intro:`settings.intro.mold`},{id:`valve`,icon:`mdi:shield-refresh`,title:`valve_protection.title`,intro:`settings.intro.valve`},{id:`compressor`,icon:`mdi:heat-pump-outline`,title:`compressor.title`,intro:`settings.intro.compressor`},{id:`heat_sources`,icon:`mdi:water-boiler`,title:`heat_sources.title`,intro:`settings.intro.heat_sources`},{id:`coil_dry`,icon:`mdi:air-filter`,title:`coil_dry.title`,intro:`settings.intro.coil_dry`}]},{label:`settings.group.more`,categories:[{id:`notifications`,icon:`mdi:bell-outline`,title:`notifications.title`,intro:`settings.intro.notifications`},{id:`reset`,icon:`mdi:restart`,title:`settings.reset_title`,intro:`settings.intro.reset`}]}],ao=new Map(io.flatMap(e=>e.categories).map(e=>[e.id,e])),oo=`general`;function so(e){return ao.get(e)}function co(e,t,n){return ao.has(e)&&(e!==`orphans`||t)?e:n?oo:``}T(),k(),z();var lo=class extends w{constructor(...e){super(...e),this.label=``,this.hint=``}static{this.styles=l`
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
  `}render(){return this.hint?x`<rs-tooltip .text=${this.hint}>
      <button type="button" class="badge" aria-label=${`${this.label}: ${this.hint}`}>
        ${this.label}
      </button>
    </rs-tooltip>`:x`<span class="badge">${this.label}</span>`}};R([D({type:String})],lo.prototype,`label`,void 0),R([D({type:String})],lo.prototype,`hint`,void 0),lo=R([E(`rs-badge`)],lo),T();var J=class extends w{_fire(e,t){this.dispatchEvent(new CustomEvent(`setting-changed`,{detail:{key:e,value:t},bubbles:!0,composed:!0}))}static{this.settingsBaseStyles=[L,l`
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
    `]}};T(),k(),z();var uo=class extends J{constructor(...e){super(...e),this.groupByFloor=!1,this.climateControlActive=!0}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.climate_control_active`,e)}
          .secondary=${A(`settings.climate_control_hint`,e)}
          .checked=${this.climateControlActive}
          @toggle-changed=${e=>this._fire(`climateControlActive`,e.detail)}
        ></rs-list-row>
      </div>
      ${to(this.hass)?x`<div class="settings-section">
              <rs-list-row
                switch
                wrap
                .heading=${A(`settings.group_by_floor`,e)}
                .checked=${this.groupByFloor}
                @toggle-changed=${e=>this._fire(`groupByFloor`,e.detail)}
              ></rs-list-row>
            </div>`:C}
    `}static{this.styles=[J.settingsBaseStyles]}};R([D({attribute:!1})],uo.prototype,`hass`,void 0),R([D({type:Boolean})],uo.prototype,`groupByFloor`,void 0),R([D({type:Boolean})],uo.prototype,`climateControlActive`,void 0),uo=R([E(`rs-settings-general`)],uo),T(),k(),z();var fo=class extends J{constructor(...e){super(...e),this.outdoorTempSensor=``,this.outdoorHumiditySensor=``,this.weatherEntity=``,this.weatherSplitEnabled=!1,this.forecastTempEntity=``,this.forecastCloudEntity=``,this.forecastHumidityEntity=``,this.forecastPrecipitationEntity=``,this.currentCloudSensor=``,this.currentWindSensor=``,this.forecastWindEntity=``,this.outdoorUnavailableNotify=!0,this.sensorStaleMinutes=180,this.tempReadoutWindowMin=5,this.sensorFrozenCheckEnabled=!1,this.sensorFrozenMinutes=30,this.sensorAutoCalibrateEnabled=!0,this._filterTemperature=e=>e.attributes?.device_class===`temperature`,this._filterHumidity=e=>e.attributes?.device_class===`humidity`,this._filterWeatherOrTempSensor=e=>e.entity_id.startsWith(`weather.`)||e.attributes?.device_class===`temperature`,this._filterWeatherOrSensor=e=>e.entity_id.startsWith(`weather.`)||e.entity_id.startsWith(`sensor.`)}_getSensorValue(e){let t=this.hass.states[e];if(!t||t.state===`unavailable`||t.state===`unknown`)return null;let n=parseFloat(t.state);return isNaN(n)?null:Math.round(n*10)/10}render(){let e=this.hass.language,t=this.outdoorTempSensor?this._getSensorValue(this.outdoorTempSensor):null,n=this.outdoorHumiditySensor?this._getSensorValue(this.outdoorHumiditySensor):null;return x`
      <div class="settings-section first">
        <div class="sensor-grid">
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorTempSensor}
              .includeDomains=${[`sensor`]}
              .entityFilter=${this._filterTemperature}
              .label=${A(`settings.outdoor_sensor_label`,e)}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.outdoorTempSensor&&this._fire(`outdoorTempSensor`,t)}}
            ></ha-entity-picker>
            ${t===null?this.outdoorTempSensor?x`<div class="current-value muted">
                      ${A(`settings.outdoor_waiting`,e)}
                    </div>`:C:x`<div class="current-value">
                    ${A(`settings.outdoor_current`,e,{temp:`${M(t,1)}\u00a0${P(this.hass)}`})}
                  </div>`}
          </div>
          <div class="sensor-field">
            <ha-entity-picker
              .hass=${this.hass}
              .value=${this.outdoorHumiditySensor}
              .includeDomains=${[`sensor`]}
              .entityFilter=${this._filterHumidity}
              .label=${A(`settings.outdoor_humidity_label`,e)}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.outdoorHumiditySensor&&this._fire(`outdoorHumiditySensor`,t)}}
            ></ha-entity-picker>
            ${n===null?this.outdoorHumiditySensor?x`<div class="current-value muted">
                      ${A(`settings.outdoor_waiting`,e)}
                    </div>`:C:x`<div class="current-value">
                    ${A(`settings.outdoor_humidity_current`,e,{value:N(n)})}
                  </div>`}
          </div>
        </div>
      </div>

      <div class="settings-section">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this.weatherEntity}
          .includeDomains=${[`weather`]}
          .label=${A(`settings.weather_entity`,e)}
          allow-custom-entity
          @value-changed=${e=>{let t=e.detail?.value??``;t!==this.weatherEntity&&this._fire(`weatherEntity`,t)}}
        ></ha-entity-picker>
        <span class="field-hint">${A(`settings.weather_entity_hint`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.weather_split_toggle`,e)}
          .secondary=${A(`settings.weather_split_toggle_hint`,e)}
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
              .label=${A(`settings.forecast_temp_label`,e)}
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
              .label=${A(`settings.current_cloud_label`,e)}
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
              .label=${A(`settings.forecast_cloud_label`,e)}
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
              .label=${A(`settings.forecast_humidity_label`,e)}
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
              .label=${A(`settings.forecast_precipitation_label`,e)}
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
              .label=${A(`settings.current_wind_label`,e)}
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
              .label=${A(`settings.forecast_wind_label`,e)}
              .disabled=${!this.weatherSplitEnabled}
              allow-custom-entity
              @value-changed=${e=>{let t=e.detail?.value??``;t!==this.forecastWindEntity&&this._fire(`forecastWindEntity`,t)}}
            ></ha-entity-picker>
          </div>
        </div>
        <span class="field-hint">${A(`settings.weather_split_source_hint`,e)}</span>
        <span class="field-hint">${A(`settings.weather_split_wind_note`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.outdoor_unavailable_notify`,e)}
          .secondary=${A(`settings.outdoor_unavailable_notify_hint`,e)}
          .checked=${this.outdoorUnavailableNotify}
          @toggle-changed=${e=>this._fire(`outdoorUnavailableNotify`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section first">
        <rs-number-field
          .label=${A(`settings.sensor_stale_label`,e)}
          .info=${A(`settings.sensor_stale_info`,e)}
          suffix="min"
          .min=${10}
          .max=${1440}
          .step=${10}
          .value=${this.sensorStaleMinutes}
          @value-changed=${e=>this._fire(`sensorStaleMinutes`,e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${A(`settings.sensor_stale_hint`,e)}</span>
        <rs-number-field
          .label=${A(`settings.temp_readout_avg_label`,e)}
          .info=${A(`settings.temp_readout_avg_info`,e)}
          suffix="min"
          .min=${0}
          .max=${120}
          .step=${1}
          .value=${this.tempReadoutWindowMin}
          @value-changed=${e=>this._fire(`tempReadoutWindowMin`,e.detail.value)}
        ></rs-number-field>
        <span class="field-hint">${A(`settings.temp_readout_avg_hint`,e)}</span>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.sensor_frozen`,e)}
          .secondary=${A(`settings.sensor_frozen_hint`,e)}
          .checked=${this.sensorFrozenCheckEnabled}
          @toggle-changed=${e=>this._fire(`sensorFrozenCheckEnabled`,e.detail)}
        ></rs-list-row>
        ${this.sensorFrozenCheckEnabled?x`<rs-number-field
                .label=${A(`settings.sensor_frozen_minutes`,e)}
                .info=${A(`settings.sensor_frozen_minutes_info`,e)}
                suffix="min"
                .min=${15}
                .max=${120}
                .step=${5}
                .value=${this.sensorFrozenMinutes}
                @value-changed=${e=>this._fire(`sensorFrozenMinutes`,e.detail.value)}
              ></rs-number-field>`:C}
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.sensor_auto_calibrate`,e)}
          .secondary=${A(`settings.sensor_auto_calibrate_hint`,e)}
          .checked=${this.sensorAutoCalibrateEnabled}
          @toggle-changed=${e=>this._fire(`sensorAutoCalibrateEnabled`,e.detail)}
        ></rs-list-row>
      </div>
    `}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],fo.prototype,`hass`,void 0),R([D({type:String})],fo.prototype,`outdoorTempSensor`,void 0),R([D({type:String})],fo.prototype,`outdoorHumiditySensor`,void 0),R([D({type:String})],fo.prototype,`weatherEntity`,void 0),R([D({type:Boolean})],fo.prototype,`weatherSplitEnabled`,void 0),R([D({type:String})],fo.prototype,`forecastTempEntity`,void 0),R([D({type:String})],fo.prototype,`forecastCloudEntity`,void 0),R([D({type:String})],fo.prototype,`forecastHumidityEntity`,void 0),R([D({type:String})],fo.prototype,`forecastPrecipitationEntity`,void 0),R([D({type:String})],fo.prototype,`currentCloudSensor`,void 0),R([D({type:String})],fo.prototype,`currentWindSensor`,void 0),R([D({type:String})],fo.prototype,`forecastWindEntity`,void 0),R([D({type:Boolean})],fo.prototype,`outdoorUnavailableNotify`,void 0),R([D({type:Number})],fo.prototype,`sensorStaleMinutes`,void 0),R([D({type:Number})],fo.prototype,`tempReadoutWindowMin`,void 0),R([D({type:Boolean})],fo.prototype,`sensorFrozenCheckEnabled`,void 0),R([D({type:Number})],fo.prototype,`sensorFrozenMinutes`,void 0),R([D({type:Boolean})],fo.prototype,`sensorAutoCalibrateEnabled`,void 0),fo=R([E(`rs-settings-sensors`)],fo),T(),k(),z();var po=class extends w{constructor(...e){super(...e),this.label=``,this.value=0,this.maxSeconds=3600,this.disabled=!1,this._typing=!1,this._lastCommitted=null}get _inputs(){return[{el:this._hh,cap:Math.floor(this.maxSeconds/3600)},{el:this._mm,cap:59},{el:this._ss,cap:59},{el:this._ms,cap:999}]}static{this.styles=[L,l`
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
    `]}_total(e){let[t,n,r,i]=e.map(e=>Number.isFinite(e)?e:0);return Math.max(0,Math.min(this.maxSeconds,t*3600+n*60+r+i/1e3))}_parts(e){let t=Math.max(0,Math.min(this.maxSeconds,e||0));return[Math.floor(t/3600),Math.floor(t%3600/60),Math.floor(t%60),Math.round(t*1e3%1e3)]}_text(e){let t=this._parts(this.value??0),n=String(t[e]);return e===1||e===2?n.padStart(2,`0`):n}updated(e){this._lastCommitted===null&&(this._lastCommitted=this.value??0),e.has(`value`)&&!this._typing&&this._syncBoxes(),e.has(`maxSeconds`)&&this._syncBoxes()}_syncBoxes(){let e=[this._hh,this._mm,this._ss,this._ms],t=document.activeElement;e.forEach((e,n)=>{e&&e!==t&&(e.value=this._text(n))})}render(){return x`${this.label?x`<div class="label">${this.label}</div>`:C}
      <div class="row">
        ${[{id:`hh`,caption:`hh`},{id:`mm`,caption:`mm`},{id:`ss`,caption:`ss`},{id:`ms`,caption:`ms`}].map((e,t)=>x`${t>0?x`<span class="colon">:</span>`:C}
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
      </div>`}_read(){return[this._hh,this._mm,this._ss,this._ms].map(e=>{let t=Number(e?.value??0);return Number.isFinite(t)?Math.max(0,t):0})}_commit(){let e=this._total(this._read());this.value=e,this._syncBoxes(),e!==Number(this._lastCommitted)&&(this._lastCommitted=e,this.dispatchEvent(new CustomEvent(`value-changed`,{detail:{value:e}})))}};R([D({attribute:!1})],po.prototype,`hass`,void 0),R([D({type:String})],po.prototype,`label`,void 0),R([D({type:Number})],po.prototype,`value`,void 0),R([D({type:Number})],po.prototype,`maxSeconds`,void 0),R([D({type:Boolean})],po.prototype,`disabled`,void 0),R([ot(`#hh`)],po.prototype,`_hh`,void 0),R([ot(`#mm`)],po.prototype,`_mm`,void 0),R([ot(`#ss`)],po.prototype,`_ss`,void 0),R([ot(`#ms`)],po.prototype,`_ms`,void 0),po=R([E(`rs-duration-field`)],po),T(),k(),z();var mo=[`peak`,`mid`,`off`,`ultra_low`],ho=`__any`,go=[{value:`monday`,abbr:`Mo`,key:`mon`},{value:`tuesday`,abbr:`Tu`,key:`tue`},{value:`wednesday`,abbr:`We`,key:`wed`},{value:`thursday`,abbr:`Th`,key:`thu`},{value:`friday`,abbr:`Fr`,key:`fri`},{value:`saturday`,abbr:`Sa`,key:`sat`},{value:`sunday`,abbr:`Su`,key:`sun`}],_o=`M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z`,vo=`M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z`,yo=`M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z`,Y=class extends J{constructor(...e){super(...e),this.touEnabled=!1,this.touTierSource=`auto`,this.touLookahead=`auto`,this.touRateEntity=``,this.touPeriodEntity=``,this.touNextChangeEntity=``,this.touNextRateEntity=``,this.touNextPeriodEntity=``,this.touNextChangeTier=``,this.touCalendarEntities=[],this.touRateWindows=[],this.touFlagEntities={},this.touPeakThreshold=null,this.touMidThreshold=null,this.touUltraThreshold=null,this.touTierInfo=null,this.touPeriodAliases={},this.touExtraTiers=[],this.touHeatMin=17,this.touHeatMax=28,this.touCoolMin=18,this.touCoolMax=30,this.touSwing=3,this.touMinSavingsPct=0,this.touPriceWeighting=!0,this.touArriveSolver=!0,this.touCopWeighting=!1,this.touFuelCosts={},this._fineTuneOpen=!1}static{this.styles=[...J.settingsBaseStyles,l`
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
    `]}_tierMode(){return this.touTierSource===`auto`?this.touPeriodEntity?`period`:Object.values(this.touFlagEntities||{}).some(e=>e)?`flags`:`rate`:this.touTierSource}_lookaheadMode(){return this.touLookahead===`auto`?this.touCalendarEntities.some(e=>e.entity_id)||this.touRateWindows.some(e=>e.start&&e.end)?`calendar`:this.touNextRateEntity||this.touNextPeriodEntity?`next_change_rate`:this.touNextChangeEntity?`next_change`:`next_change_rate`:this.touLookahead}render(){let e=this.hass.language,t=this._tierMode(),n=this._lookaheadMode();return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`tou.enabled`,e)}
          .checked=${this.touEnabled}
          @toggle-changed=${e=>this._fire(`touEnabled`,e.detail)}
        ></rs-list-row>
        <p class="note">${A(`tou.enabled_hint`,e)}</p>
      </div>
      ${this.touEnabled?x`
              <div class="section-label">${A(`tou.source`,e)}</div>
              <div class="hint">${A(`tou.source_hint`,e)}</div>

              <div class="section-label">${A(`tou.tier_from`,e)}</div>
              ${this._radioOption(`tou_src`,`tou.src.rate`,`tou.src.rate_desc`,`rate`,t,e=>this._fire(`touTierSource`,e))}
              ${this._radioOption(`tou_src`,`tou.src.period`,`tou.src.period_desc`,`period`,t,e=>this._fire(`touTierSource`,e))}
              ${this._radioOption(`tou_src`,`tou.src.flags`,`tou.src.flags_desc`,`flags`,t,e=>this._fire(`touTierSource`,e))}
              <div class="mode-fields">
                ${t===`period`?x`<ha-entity-picker
                          .hass=${this.hass}
                          .value=${this.touPeriodEntity}
                          .includeDomains=${[`sensor`,`input_select`]}
                          .label=${A(`tou.period_entity`,e)}
                          @value-changed=${e=>this._fire(`touPeriodEntity`,e.detail?.value??``)}
                        ></ha-entity-picker>
                        ${this._rateAuxPicker()}`:C}
                ${t===`rate`?x`<ha-entity-picker
                          .hass=${this.hass}
                          .value=${this.touRateEntity}
                          .includeDomains=${[`sensor`,`input_number`]}
                          .label=${A(`tou.rate_entity`,e)}
                          @value-changed=${e=>this._fire(`touRateEntity`,e.detail?.value??``)}
                        ></ha-entity-picker>
                        <div class="section-label">${A(`tou.thresholds`,e)}</div>
                        <div class="hint">${A(`tou.thresholds_hint`,e)}</div>
                        <div class="tier-grid">
                          ${this._thresholdField(`touPeakThreshold`,A(`tou.peak_threshold`,e),this.touPeakThreshold)}
                          ${this._thresholdField(`touMidThreshold`,A(`tou.mid_threshold`,e),this.touMidThreshold)}
                          ${this._thresholdField(`touUltraThreshold`,A(`tou.ultra_threshold`,e),this.touUltraThreshold)}
                        </div>`:C}
                ${t===`flags`?x`<div class="hint">${A(`tou.flags_hint`,e)}</div>
                        <div class="tier-grid">
                          ${mo.map(t=>x`<ha-entity-picker
                                .hass=${this.hass}
                                .value=${this.touFlagEntities[t]??``}
                                .includeDomains=${[`input_boolean`,`binary_sensor`]}
                                .label=${A(`tou.tier.${t}`,e)}
                                @value-changed=${e=>{let n={...this.touFlagEntities,[t]:e.detail?.value??``};this._fire(`touFlagEntities`,n)}}
                              ></ha-entity-picker>`)}
                        </div>
                        ${this._rateAuxPicker()}`:C}
              </div>

              <div class="section-label">${A(`tou.future_from`,e)}</div>
              ${this._radioOption(`tou_look`,`tou.lk.calendar`,`tou.lk.calendar_desc`,`calendar`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.next_rate`,`tou.lk.next_rate_desc`,`next_change_rate`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.next_change`,`tou.lk.next_change_desc`,`next_change`,n,e=>this._fire(`touLookahead`,e))}
              ${this._radioOption(`tou_look`,`tou.lk.none`,`tou.lk.none_desc`,`none`,n,e=>this._fire(`touLookahead`,e))}
              <div class="mode-fields">
                ${n===`calendar`?x`${this.touCalendarEntities.map((e,t)=>this._renderCalendarRow(e,t))}
                        ${this.touCalendarEntities.length<4?x`<ha-button class="add-button" @click=${this._addCalendar}>
                                <ha-icon icon="mdi:plus" slot="icon"></ha-icon>
                                ${A(`tou.add_calendar`,e)}
                              </ha-button>`:C}
                        <div class="section-label">${A(`tou.rate_windows`,e)}</div>
                        <div class="hint">${A(`tou.rate_windows_hint`,e)}</div>
                        ${this.touRateWindows.map((e,t)=>this._renderRateWindow(e,t))}
                        <div class="window-row window-row--add" @click=${this._addRateWindow}>
                          <ha-icon icon="mdi:plus"></ha-icon>
                          <span>${A(`tou.add_window`,e)}</span>
                        </div>`:C}
                ${n===`next_change_rate`?x`${this._nextChangeTimeRow()}
                        <div class="picker-row">
                          <ha-entity-picker
                            .hass=${this.hass}
                            .value=${this.touNextRateEntity}
                            .includeDomains=${[`sensor`,`input_number`]}
                            .label=${A(`tou.next_rate_entity`,e)}
                            @value-changed=${e=>this._fire(`touNextRateEntity`,e.detail?.value??``)}
                          ></ha-entity-picker>
                          ${this.touNextRateEntity?x`<ha-icon-button
                                  .path=${_o}
                                  .label=${A(`tou.clear`,e)}
                                  @click=${()=>this._fire(`touNextRateEntity`,``)}
                                ></ha-icon-button>`:C}
                        </div>
                        <div class="hint">${A(`tou.next_rate_hint`,e)}</div>
                        ${this._nextPeriodPicker()}`:C}
                ${n===`next_change`?x`${this._nextChangeTimeRow()} ${this._renderNextTierSelect()}
                        <div class="hint">${A(`tou.next_change_tier_hint`,e)}</div>
                        ${this._nextPeriodPicker()}`:C}
              </div>

              ${this._renderExtraTiers(e)} ${this._renderTierDictionary(e)}

              <div class="fine-tune-row" @click=${()=>this._fineTuneOpen=!this._fineTuneOpen}>
                <ha-icon
                  icon=${this._fineTuneOpen?`mdi:chevron-down`:`mdi:chevron-right`}
                ></ha-icon>
                <div>
                  <div class="fine-tune-label">${A(`tou.fine_tune`,e)}</div>
                  <div class="hint">${A(`tou.fine_tune_hint`,e)}</div>
                </div>
              </div>
              ${this._fineTuneOpen?x`
                      <div class="section-label">${A(`tou.shaping`,e)}</div>
                      <div class="hint">${A(`tou.shaping_hint`,e)}</div>
                      <div class="tier-grid shaping-grid">
                        <div class="col-header">${A(`tou.col_heating`,e)}</div>
                        <div class="col-header">${A(`tou.col_cooling`,e)}</div>
                        ${this._tempField(`touHeatMin`,A(`tou.clamp_min`,e),this.touHeatMin,5,35)}
                        ${this._tempField(`touCoolMin`,A(`tou.clamp_min`,e),this.touCoolMin,5,35)}
                        ${this._tempField(`touHeatMax`,A(`tou.clamp_max`,e),this.touHeatMax,10,40)}
                        ${this._tempField(`touCoolMax`,A(`tou.clamp_max`,e),this.touCoolMax,10,40)}
                        <div class="col-span">${A(`tou.both_steps`,e)}</div>
                        ${this._deltaField(`touSwing`,A(`tou.swing`,e),this.touSwing,0,10)}
                        ${this._savingsField()}
                      </div>
                      <div class="hint">${A(`tou.min_savings_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${A(`tou.price_weighting`,e)}
                        .checked=${this.touPriceWeighting}
                        @toggle-changed=${e=>this._fire(`touPriceWeighting`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${A(`tou.price_weighting_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${A(`tou.arrive_solver`,e)}
                        .checked=${this.touArriveSolver}
                        @toggle-changed=${e=>this._fire(`touArriveSolver`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${A(`tou.arrive_solver_hint`,e)}</div>
                      <rs-list-row
                        switch
                        wrap
                        .heading=${A(`tou.cop_weighting`,e)}
                        .checked=${this.touCopWeighting}
                        @toggle-changed=${e=>this._fire(`touCopWeighting`,e.detail)}
                      ></rs-list-row>
                      <div class="hint">${A(`tou.cop_weighting_hint`,e)}</div>
                      <div class="section-label">${A(`tou.fuel_prices`,e)}</div>
                      <div class="hint">${A(`tou.fuel_prices_hint`,e)}</div>
                      ${this._fuelCostField(`gas`,`tou.fuel_gas`)}
                      ${this._fuelCostField(`oil`,`tou.fuel_oil`)}
                      ${this._fuelCostField(`propane`,`tou.fuel_propane`)}
                    `:C}
            `:C}
    `}_fuelCostField(e,t){let n=this.hass.language;return x`<rs-number-field
      allow-empty
      .hass=${this.hass}
      .label=${A(t,n)}
      suffix="$/kWh"
      .step=${.001}
      .min=${0}
      .max=${10}
      .value=${this.touFuelCosts[e]??null}
      @value-changed=${t=>{let n={...this.touFuelCosts};t.detail.value===null?delete n[e]:n[e]=t.detail.value,this._fire(`touFuelCosts`,n)}}
    ></rs-number-field>`}_radioOption(e,t,n,r,i,a){let o=this.hass.language;return x`<label class="radio-option">
      <input
        type="radio"
        name=${e}
        .checked=${i===r}
        @change=${()=>a(r)}
      />
      <span class="radio-text">
        <span class="radio-title">${A(t,o)}</span>
        <span class="radio-desc">${A(n,o)}</span>
      </span>
    </label>`}_rateAuxPicker(){let e=this.hass.language;return x`<div>
      <ha-entity-picker
        .hass=${this.hass}
        .value=${this.touRateEntity}
        .includeDomains=${[`sensor`,`input_number`]}
        .label=${A(`tou.rate_entity`,e)}
        @value-changed=${e=>this._fire(`touRateEntity`,e.detail?.value??``)}
      ></ha-entity-picker>
      <div class="hint">${A(`tou.rate_aux_hint`,e)}</div>
    </div>`}_nextChangeTimeRow(){let e=this.hass.language;return x`<div class="picker-row">
      <ha-entity-picker
        .hass=${this.hass}
        .value=${this.touNextChangeEntity}
        .includeDomains=${[`sensor`,`input_datetime`]}
        .label=${A(`tou.next_change_entity`,e)}
        @value-changed=${e=>this._fire(`touNextChangeEntity`,e.detail?.value??``)}
      ></ha-entity-picker>
      ${this.touNextChangeEntity?x`<ha-icon-button
              .path=${_o}
              .label=${A(`tou.clear`,e)}
              @click=${()=>this._fire(`touNextChangeEntity`,``)}
            ></ha-icon-button>`:C}
    </div>`}_nextPeriodPicker(){let e=this.hass.language;return x` <div class="picker-row">
        <ha-entity-picker
          .hass=${this.hass}
          .value=${this.touNextPeriodEntity}
          .includeDomains=${[`sensor`,`input_select`]}
          .label=${A(`tou.next_period_entity`,e)}
          @value-changed=${e=>this._fire(`touNextPeriodEntity`,e.detail?.value??``)}
        ></ha-entity-picker>
        ${this.touNextPeriodEntity?x`<ha-icon-button
                .path=${_o}
                .label=${A(`tou.clear`,e)}
                @click=${()=>this._fire(`touNextPeriodEntity`,``)}
              ></ha-icon-button>`:C}
      </div>
      <div class="hint">${A(`tou.next_period_hint`,e)}</div>`}_renderNextTierSelect(){let e=this.hass.language;return x`<ha-select
      .label=${A(`tou.next_change_tier`,e)}
      .value=${this.touNextChangeTier||ho}
      .options=${[{value:ho,label:A(`tou.not_set`,e)},...mo.map(t=>({value:t,label:A(`tou.tier.${t}`,e)}))]}
      @selected=${e=>{let t=Gn(e);t&&this._fire(`touNextChangeTier`,t===ho?``:t)}}
      @closed=${e=>e.stopPropagation()}
      fixedMenuPosition
    ></ha-select>`}_tempField(e,t,n,r,i){let a=rn(r,i,this.hass);return x`<ha-textfield
      type="number"
      .value=${String(F(n,this.hass))}
      .label=${t}
      .suffix=${P(this.hass)}
      min=${a.min}
      max=${a.max}
      step=${nn(this.hass)}
      @change=${t=>{let n=parseFloat(t.target.value);isNaN(n)||this._fire(e,$t(n,this.hass))}}
    ></ha-textfield>`}_deltaField(e,t,n,r,i){return x`<ha-textfield
      type="number"
      .value=${String(I(n,this.hass))}
      .label=${t}
      .suffix=${`Δ${P(this.hass)}`}
      min=${String(I(r,this.hass))}
      max=${String(I(i,this.hass))}
      step=${nn(this.hass)}
      @change=${t=>{let n=parseFloat(t.target.value);isNaN(n)||this._fire(e,en(n,this.hass))}}
    ></ha-textfield>`}_savingsField(){let e=this.hass.language;return x`<ha-textfield
      type="number"
      .value=${String(this.touMinSavingsPct)}
      .label=${A(`tou.min_savings`,e)}
      .suffix=${`%`}
      min="0"
      max="99"
      step="1"
      @change=${e=>{let t=parseFloat(e.target.value);isNaN(t)||this._fire(`touMinSavingsPct`,Math.min(99,Math.max(0,Math.round(t))))}}
    ></ha-textfield>`}_thresholdField(e,t,n){return x`<ha-textfield
      type="number"
      step="0.001"
      .value=${n==null?``:String(n)}
      .label=${t}
      @change=${t=>{let n=t.target.value.trim(),r=n===``?null:parseFloat(n);this._fire(e,r==null||isNaN(r)?null:r)}}
    ></ha-textfield>`}_renderCalendarRow(e,t){return x`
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
          .options=${mo.map(e=>({value:e,label:A(`tou.tier.${e}`,this.hass.language)}))}
          @selected=${e=>{let n=Gn(e);if(n){let e=[...this.touCalendarEntities];e[t]={...e[t],tier:n},this._fire(`touCalendarEntities`,e)}}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
        <ha-icon-button
          .path=${_o}
          @click=${()=>this._fire(`touCalendarEntities`,this.touCalendarEntities.filter((e,n)=>n!==t))}
        ></ha-icon-button>
      </div>
    `}_addCalendar(){this._fire(`touCalendarEntities`,[...this.touCalendarEntities,{entity_id:``,tier:`peak`}])}_addRateWindow(){this._fire(`touRateWindows`,[...this.touRateWindows,{id:self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`,rate:0,start:``,end:``,days:[]}])}_renderRateWindow(e,t){let n=this.hass.language,r=e=>{let n=[...this.touRateWindows];n[t]={...n[t],...e},this._fire(`touRateWindows`,n)},i=t=>r({days:e.days.includes(t)?e.days.filter(e=>e!==t):[...e.days,t]});return x`<div class="window-row">
      <ha-textfield
        type="number"
        step="0.001"
        .value=${String(e.rate)}
        .label=${A(`tou.win_rate`,n)}
        @change=${e=>{let t=parseFloat(e.target.value);isNaN(t)||r({rate:t})}}
      ></ha-textfield>
      <ha-textfield
        .value=${e.start}
        .label=${A(`tou.win_start`,n)}
        pattern="[0-9]{1,2}:[0-9]{2}"
        @change=${e=>r({start:e.target.value})}
      ></ha-textfield>
      <ha-textfield
        .value=${e.end}
        .label=${A(`tou.win_end`,n)}
        pattern="[0-9]{1,2}:[0-9]{2}"
        @change=${e=>r({end:e.target.value})}
      ></ha-textfield>
      <div class="window-days">
        ${go.map(t=>x`<label class="day-chip" title=${A(`tou.day.${t.key}`,n)}>
              <input
                type="checkbox"
                .checked=${e.days.includes(t.value)}
                @change=${()=>i(t.value)}
              />
              <span>${t.abbr}</span>
            </label>`)}
      </div>
      <ha-icon-button
        .path=${_o}
        .label=${A(`tou.clear`,n)}
        @click=${()=>this._fire(`touRateWindows`,this.touRateWindows.filter((e,n)=>n!==t))}
      ></ha-icon-button>
    </div>`}_num(e){return new Intl.NumberFormat(j,{maximumFractionDigits:4}).format(e)}_rateText(e,t,n){if(!e||e.rate==null||e.kind==null)return A(`tou.dic_no_price`,n);let r=t?` ${t}`:``,i=(e.count!=null&&e.count>=2&&e.min!=null&&e.max!=null&&e.min<e.max?`${this._num(e.min)}–${this._num(e.max)}${r}`:null)??`${this._num(e.rate)}${r}`;return e.kind===`cutoff`?`≥ ${i}`:e.kind===`last`?`${i} (${A(`tou.dic_last_known`,n)})`:i}_clock(e){return new Date(e*1e3).toLocaleTimeString(j,{hour:`2-digit`,minute:`2-digit`})}_summaryLine(e,t){let n=[];if(e.current){let r=e.unit?` ${e.unit}`:``,i=e.current.stale?` (${A(`tou.dic_last_known`,t)})`:``;n.push(`${A(`tou.dic_now_label`,t)} ${this._tierName(e.current.tier,e,t)} · ${this._num(e.current.rate)}${r}${i}`)}if(e.next){let r=e.next.rate==null?``:` · ${this._num(e.next.rate)}${e.unit?` ${e.unit}`:``}`,i=e.next.stale?` (${A(`tou.dic_last_known`,t)})`:``,a=e.next.ts==null?``:` ${this._clock(e.next.ts)}`;n.push(`${A(`tou.dic_next_label`,t)} ${this._tierName(e.next.tier,e,t)}${a}${r}${i}`)}let r=e.next_hint?A(`tou.dic_next_hint_${e.next_hint}`,t):``;return n.length===0&&!r?C:x`${n.length?x`<div class="dic-summary">${n.join(` — `)}</div>`:C}${r?x`<div class="dic-next-hint">${r}</div>`:C}`}_assignAlias(e,t){let n={...this.touPeriodAliases};t===``?delete n[e]:n[e]=t,this._fire(`touPeriodAliases`,n)}_tierName(e,t,n){return t.tiers[e]?.label??A(`tou.tier.${e}`,n)}_renderExtraTiers(e){let t=this.touExtraTiers??[],n=(e,n)=>this._fire(`touExtraTiers`,t.map((t,r)=>r===e?{...t,...n}:t)),r=e=>this._fire(`touExtraTiers`,t.filter((t,n)=>n!==e)),i=(e,n)=>{let r=e+n;if(r<0||r>=t.length)return;let i=[...t],[a]=i.splice(e,1);i.splice(r,0,a),this._fire(`touExtraTiers`,i)};return x`
      <div class="section-label">${A(`tou.sources_title`,e)}</div>
      <div class="hint">${A(`tou.sources_hint`,e)}</div>
      ${t.map((a,o)=>x`<div class="tier-grid source-row">
            <ha-textfield
              .label=${A(`tou.source_name`,e)}
              .value=${a.name??``}
              @change=${e=>n(o,{name:e.target.value.trim()})}
            ></ha-textfield>
            <div class="picker-row">
              <ha-entity-picker
                .hass=${this.hass}
                .value=${a.entity_id??``}
                .includeDomains=${[`sensor`,`binary_sensor`,`select`,`input_boolean`,`input_select`,`input_number`]}
                .label=${A(`tou.source_entity`,e)}
                @value-changed=${e=>n(o,{entity_id:e.detail?.value??``})}
              ></ha-entity-picker>
              <ha-icon-button
                class="source-del"
                .path=${_o}
                .label=${A(`tou.source_delete`,e)}
                @click=${()=>r(o)}
              ></ha-icon-button>
            </div>
            <ha-select
              .label=${A(`tou.source_kind`,e)}
              .value=${a.kind??`binary_on`}
              .options=${[{value:`binary_on`,label:A(`tou.source_kind.binary_on`,e)},{value:`numeric_above`,label:A(`tou.source_kind.numeric_above`,e)},{value:`numeric_below`,label:A(`tou.source_kind.numeric_below`,e)},{value:`state`,label:A(`tou.source_kind.state`,e)}]}
              @selected=${e=>{let t=Gn(e);(t===`binary_on`||t===`numeric_above`||t===`numeric_below`||t===`state`)&&n(o,{kind:t})}}
              @closed=${e=>e.stopPropagation()}
              fixedMenuPosition
            ></ha-select>
            ${a.kind===`numeric_above`||a.kind===`numeric_below`?x`<ha-textfield
                    type="number"
                    .label=${A(`tou.source_threshold`,e)}
                    .value=${String(a.threshold??0)}
                    @change=${e=>n(o,{threshold:parseFloat(e.target.value)||0})}
                  ></ha-textfield>`:a.kind===`state`?x`<ha-textfield
                      .label=${A(`tou.source_states`,e)}
                      .value=${(a.states??[]).join(`, `)}
                      @change=${e=>n(o,{states:e.target.value.split(`,`).map(e=>e.trim()).filter(e=>e)})}
                    ></ha-textfield>`:x`<div></div>`}
            <rs-duration-field
              .label=${A(`tou.source_for`,e)}
              .value=${a.for_seconds??300}
              @value-changed=${e=>n(o,{for_seconds:e.detail.value})}
            ></rs-duration-field>
            <ha-textfield
              type="number"
              .label=${A(`tou.source_cost`,e)}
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
                <span>${A(`tou.source_enabled`,e)}</span>
              </label>
              <ha-icon-button
                .path=${vo}
                .label=${A(`tou.row_up`,e)}
                .disabled=${o===0}
                @click=${()=>i(o,-1)}
              ></ha-icon-button>
              <ha-icon-button
                .path=${yo}
                .label=${A(`tou.row_down`,e)}
                .disabled=${o>=t.length-1}
                @click=${()=>i(o,1)}
              ></ha-icon-button>
            </div>
          </div>`)}
      ${t.length>0?x`<div class="hint">${A(`tou.sources_cost_hint`,e)}</div>`:C}
      <div class="window-row window-row--add" @click=${()=>this._fire(`touExtraTiers`,[...t,{id:`x${Date.now().toString(36)}`,name:A(`tou.source_default_name`,e),entity_id:``,kind:`binary_on`,for_seconds:300,cost:null,enabled:!0}])}>
        <ha-icon icon="mdi:plus"></ha-icon>
        <span>${A(`tou.source_add`,e)}</span>
      </div>
    `}_renderTierDictionary(e){let t=this.touTierInfo;return t===null?x`
        <div class="section-label">${A(`tou.dic_title`,e)}</div>
        <div class="hint">${A(`tou.dic_hint`,e)}</div>
        <div class="hint">${A(`tou.dic_not_running`,e)}</div>
      `:x`
      <div class="section-label">${A(`tou.dic_title`,e)}</div>
      <div class="hint">${A(`tou.dic_hint`,e)}</div>
      ${this._summaryLine(t,e)}
      <div class="dic-rows">
        ${Object.keys(t.tiers).map(n=>this._renderDicRow(n,t,e))}
      </div>
      ${(t.unmapped??[]).length>0?this._renderUnmapped(t,e):C}
      <div class="hint">${A(`tou.dic_cutoff_hint`,e)}</div>
    `}_renderDicRow(e,t,n){let r=t.tiers[e],i=r?.current?x`<span class="dic-now">${A(`tou.dic_now`,n)}</span>`:C,a=t.next?.tier===e?x`<span class="dic-next">${A(`tou.dic_next_badge`,n)}</span>`:C,o=(r?.names??[]).map(e=>this._renderVocabChip(e,n));return x`
      <div class="dic-row">
        <span class="dic-tier"
          >${r?.label||A(`tou.tier.${e}`,n)}${i}${a}</span
        >
        <span class="dic-price">${this._rateText(r,t.unit,n)}</span>
        <span>${o}</span>
      </div>
    `}_renderVocabChip(e,t){return this.touPeriodAliases[e]?x`<span
      class="vocab-chip alias"
      title=${A(`tou.dic_remove_alias`,t)}
      @click=${()=>this._assignAlias(e,``)}
      >${e} ×</span
    >`:x`<span class="vocab-chip">${e}</span>`}_renderUnmapped(e,t){return x`
      <div class="dic-unmapped-title">${A(`tou.dic_unmapped_title`,t)}</div>
      <div class="hint">${A(`tou.dic_unmapped_hint`,t)}</div>
      <div class="dic-rows">${e.unmapped.map(e=>this._renderUnmappedRow(e,t))}</div>
    `}_renderUnmappedRow(e,t){return x`
      <div class="dic-row">
        <span class="vocab-chip">${e.state}</span>
        <span class="dic-count">×${e.count}</span>
        <ha-select
          .label=${A(`tou.dic_assign`,t)}
          .value=${this.touPeriodAliases[e.state]??``}
          .options=${mo.map(e=>({value:e,label:A(`tou.tier.${e}`,t)}))}
          @selected=${t=>{let n=Gn(t);n&&this._assignAlias(e.state,n)}}
          @closed=${e=>e.stopPropagation()}
          fixedMenuPosition
        ></ha-select>
      </div>
    `}};R([D({attribute:!1})],Y.prototype,`hass`,void 0),R([D({type:Boolean})],Y.prototype,`touEnabled`,void 0),R([D({type:String})],Y.prototype,`touTierSource`,void 0),R([D({type:String})],Y.prototype,`touLookahead`,void 0),R([D({type:String})],Y.prototype,`touRateEntity`,void 0),R([D({type:String})],Y.prototype,`touPeriodEntity`,void 0),R([D({type:String})],Y.prototype,`touNextChangeEntity`,void 0),R([D({type:String})],Y.prototype,`touNextRateEntity`,void 0),R([D({type:String})],Y.prototype,`touNextPeriodEntity`,void 0),R([D({type:String})],Y.prototype,`touNextChangeTier`,void 0),R([D({type:Array})],Y.prototype,`touCalendarEntities`,void 0),R([D({type:Array})],Y.prototype,`touRateWindows`,void 0),R([D({attribute:!1})],Y.prototype,`touFlagEntities`,void 0),R([D({attribute:!1})],Y.prototype,`touPeakThreshold`,void 0),R([D({attribute:!1})],Y.prototype,`touMidThreshold`,void 0),R([D({attribute:!1})],Y.prototype,`touUltraThreshold`,void 0),R([D({attribute:!1})],Y.prototype,`touTierInfo`,void 0),R([D({attribute:!1})],Y.prototype,`touPeriodAliases`,void 0),R([D({type:Array})],Y.prototype,`touExtraTiers`,void 0),R([D({type:Number})],Y.prototype,`touHeatMin`,void 0),R([D({type:Number})],Y.prototype,`touHeatMax`,void 0),R([D({type:Number})],Y.prototype,`touCoolMin`,void 0),R([D({type:Number})],Y.prototype,`touCoolMax`,void 0),R([D({type:Number})],Y.prototype,`touSwing`,void 0),R([D({type:Number})],Y.prototype,`touMinSavingsPct`,void 0),R([D({type:Boolean})],Y.prototype,`touPriceWeighting`,void 0),R([D({type:Boolean})],Y.prototype,`touArriveSolver`,void 0),R([D({type:Boolean})],Y.prototype,`touCopWeighting`,void 0),R([D({attribute:!1})],Y.prototype,`touFuelCosts`,void 0),R([O()],Y.prototype,`_fineTuneOpen`,void 0),Y=R([E(`rs-settings-tou`)],Y),T(),k(),z();var bo=class extends J{constructor(...e){super(...e),this.controlMode=`rhc`,this.outdoorCoolingMin=16,this.outdoorHeatingMax=22,this.predictionEnabled=!0,this.activityLogEnabled=!1,this.scheduleOffAction=`eco`}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <span class="field-label">${A(`settings.control_mode`,e)}</span>
        <rs-segmented
          .label=${A(`settings.control_mode`,e)}
          .options=${[{value:`rhc`,label:A(`settings.control_mode_rhc`,e),icon:`mdi:brain`},{value:`bangbang`,label:A(`settings.control_mode_simple`,e),icon:`mdi:toggle-switch-outline`}]}
          .value=${this.controlMode}
          @value-changed=${e=>this._setControlMode(e.detail.value)}
        ></rs-segmented>
        <p class="hint">${A(`settings.control_mode_hint`,e)}</p>
      </div>

      <div class="settings-section">
        <div class="threshold-grid">
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${A(`settings.outdoor_cooling_min`,e)}
            .hint=${A(`settings.outdoor_cooling_min_hint`,e)}
            .min=${-10}
            .max=${40}
            .value=${this.outdoorCoolingMin}
            @value-changed=${e=>this._fire(`outdoorCoolingMin`,e.detail.value)}
          ></rs-number-field>
          <rs-number-field
            .hass=${this.hass}
            kind="temperature"
            .label=${A(`settings.outdoor_heating_max`,e)}
            .hint=${A(`settings.outdoor_heating_max_hint`,e)}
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
          .heading=${A(`settings.prediction_enabled`,e)}
          .secondary=${A(`settings.prediction_enabled_hint`,e)}
          .checked=${this.predictionEnabled}
          @toggle-changed=${e=>this._fire(`predictionEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.activity_log_enabled`,e)}
          .secondary=${A(`settings.activity_log_enabled_hint`,e)}
          .checked=${this.activityLogEnabled}
          @toggle-changed=${e=>this._fire(`activityLogEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <span class="field-label">${A(`schedule.off_action_label`,e)}</span>
        <rs-segmented
          wrap
          .label=${A(`schedule.off_action_label`,e)}
          .options=${[{value:`eco`,label:A(`schedule.off_action_eco`,e),icon:`mdi:leaf`},{value:`off`,label:A(`schedule.off_action_off`,e),icon:`mdi:power`}]}
          .value=${this.scheduleOffAction}
          @value-changed=${e=>{let t=e.detail.value;t&&t!==this.scheduleOffAction&&this._fire(`scheduleOffAction`,t)}}
        ></rs-segmented>
      </div>
    `}_setControlMode(e){this.controlMode!==e&&this._fire(`controlMode`,e)}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],bo.prototype,`hass`,void 0),R([D({type:String})],bo.prototype,`controlMode`,void 0),R([D({type:Number})],bo.prototype,`outdoorCoolingMin`,void 0),R([D({type:Number})],bo.prototype,`outdoorHeatingMax`,void 0),R([D({type:Boolean})],bo.prototype,`predictionEnabled`,void 0),R([D({type:Boolean})],bo.prototype,`activityLogEnabled`,void 0),R([D({type:String})],bo.prototype,`scheduleOffAction`,void 0),bo=R([E(`rs-settings-control`)],bo),T(),k(),z();var xo=class extends J{constructor(...e){super(...e),this.presenceEnabled=!1,this.presencePersons=[],this.presenceAwayAction=`eco`,this.presenceClearsOverride=!1}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`presence.switch`,e)}
          .checked=${this.presenceEnabled}
          @toggle-changed=${e=>this._fire(`presenceEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.presenceEnabled?x`
              <div class="settings-section stack">
                <p class="note">${A(`presence.hint_detail`,e)}</p>
                ${this.presencePersons.length>0?x`
                        <div class="person-list">
                          ${this.presencePersons.map(t=>{let n=this.hass.states[t]?.attributes?.friendly_name??t.split(`.`).slice(1).join(`.`);return x`
                              <div class="person-row">
                                <ha-icon icon="mdi:account" aria-hidden="true"></ha-icon>
                                <span class="person-name">${n}</span>
                                <rs-icon-button
                                  size="sm"
                                  icon="mdi:close"
                                  .label=${A(`common.remove_named`,e,{name:String(n)})}
                                  @click=${()=>this._fire(`presencePersons`,this.presencePersons.filter(e=>e!==t))}
                                ></rs-icon-button>
                              </div>
                            `})}
                        </div>
                      `:C}
                <ha-entity-picker
                  .hass=${this.hass}
                  .includeDomains=${[`person`,`device_tracker`,`binary_sensor`,`input_boolean`]}
                  .entityFilter=${e=>!this.presencePersons.includes(e.entity_id)}
                  .label=${A(`presence.add_entity`,e)}
                  @value-changed=${e=>{let t=e.detail?.value;t&&!this.presencePersons.includes(t)&&this._fire(`presencePersons`,[...this.presencePersons,t]);let n=e.target;n.value=``}}
                ></ha-entity-picker>
              </div>
              <div class="settings-section">
                <span class="field-label">${A(`presence.away_action_label`,e)}</span>
                <rs-segmented
                  wrap
                  .label=${A(`presence.away_action_label`,e)}
                  .options=${[{value:`eco`,label:A(`presence.away_action_eco`,e),icon:`mdi:leaf`},{value:`off`,label:A(`presence.away_action_off`,e),icon:`mdi:power`}]}
                  .value=${this.presenceAwayAction}
                  @value-changed=${e=>{let t=e.detail.value;t&&t!==this.presenceAwayAction&&this._fire(`presenceAwayAction`,t)}}
                ></rs-segmented>
              </div>
              <div class="settings-section">
                <rs-list-row
                  switch
                  wrap
                  .heading=${A(`presence.clears_override_label`,e)}
                  .secondary=${A(`presence.clears_override_hint`,e)}
                  .checked=${this.presenceClearsOverride}
                  @toggle-changed=${e=>this._fire(`presenceClearsOverride`,e.detail)}
                ></rs-list-row>
              </div>
            `:C}
    `}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],xo.prototype,`hass`,void 0),R([D({type:Boolean})],xo.prototype,`presenceEnabled`,void 0),R([D({type:Array})],xo.prototype,`presencePersons`,void 0),R([D({type:String})],xo.prototype,`presenceAwayAction`,void 0),R([D({type:Boolean})],xo.prototype,`presenceClearsOverride`,void 0),xo=R([E(`rs-settings-presence`)],xo),T(),k(),z();var So=class extends J{constructor(...e){super(...e),this.vacationActive=!1,this.vacationTemp=15,this.vacationUntil=``,this._time=`00:00`}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`vacation.switch`,e)}
          .secondary=${A(`vacation.hint`,e)}
          .checked=${this.vacationActive}
          @toggle-changed=${e=>{let t=e.detail;this._fire(`vacationActive`,t),t||this._fire(`vacationUntil`,``)}}
        ></rs-list-row>
      </div>

      ${this.vacationActive?x`
              <div class="settings-section">
                <div class="threshold-grid" style="align-items: end">
                  <div class="threshold-field end">${this._renderEndDate()}</div>
                  <rs-number-field
                    .hass=${this.hass}
                    kind="temperature"
                    .label=${A(`vacation.setback_temp`,e)}
                    .min=${5}
                    .max=${25}
                    .value=${this.vacationTemp}
                    @value-changed=${e=>this._fire(`vacationTemp`,e.detail.value)}
                  ></rs-number-field>
                </div>
              </div>
            `:C}
    `}_renderEndDate(){let e=this.hass.language;if(customElements.get(`ha-selector`)){let[t,n]=this.vacationUntil?this.vacationUntil.split(`T`):[``,``];return x`<div class="end-date">
        <ha-selector
          class="date"
          .hass=${this.hass}
          .selector=${{date:{}}}
          .label=${A(`vacation.end_day`,e)}
          .required=${!1}
          .value=${t}
          @value-changed=${e=>{e.stopPropagation(),this._setEnd(e.detail.value??``,n||this._time)}}
        ></ha-selector>
        <ha-selector
          class="time"
          .hass=${this.hass}
          .selector=${{time:{no_second:!0}}}
          .label=${A(`vacation.end_time`,e)}
          .required=${!1}
          .value=${n||this._time}
          @value-changed=${e=>{e.stopPropagation(),this._time=(e.detail.value??``).slice(0,5)||`00:00`,t&&this._setEnd(t,this._time)}}
        ></ha-selector>
      </div>`}return x`<label class="field-label" for="vacation-until"
        >${A(`vacation.end_date`,e)}</label
      >
      <ha-textfield
        id="vacation-until"
        .value=${this.vacationUntil}
        aria-label=${A(`vacation.end_date`,e)}
        type="datetime-local"
        @change=${e=>this._fire(`vacationUntil`,e.target.value)}
      ></ha-textfield>`}_setEnd(e,t){let n=e?`${e}T${t.slice(0,5)||`00:00`}`:``;n!==this.vacationUntil&&this._fire(`vacationUntil`,n)}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],So.prototype,`hass`,void 0),R([D({type:Boolean})],So.prototype,`vacationActive`,void 0),R([D({type:Number})],So.prototype,`vacationTemp`,void 0),R([D({type:String})],So.prototype,`vacationUntil`,void 0),R([O()],So.prototype,`_time`,void 0),So=R([E(`rs-settings-vacation`)],So),T(),k(),z();var Co=class extends J{constructor(...e){super(...e),this.valveProtectionEnabled=!1,this.valveProtectionInterval=7}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`valve_protection.title`,e)}
          .secondary=${A(`valve_protection.hint`,e)}
          .checked=${this.valveProtectionEnabled}
          @toggle-changed=${e=>this._fire(`valveProtectionEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.valveProtectionEnabled?x`
              <div class="settings-section">
                <div class="threshold-grid">
                  <rs-number-field
                    .label=${A(`valve_protection.interval_label`,e)}
                    .suffix=${A(`valve_protection.interval_suffix`,e)}
                    .hint=${A(`valve_protection.interval_hint`,e)}
                    .min=${1}
                    .max=${90}
                    .value=${this.valveProtectionInterval}
                    @value-changed=${e=>this._fire(`valveProtectionInterval`,e.detail.value)}
                  ></rs-number-field>
                </div>
              </div>
            `:C}
    `}static{this.styles=[J.settingsBaseStyles]}};R([D({attribute:!1})],Co.prototype,`hass`,void 0),R([D({type:Boolean})],Co.prototype,`valveProtectionEnabled`,void 0),R([D({type:Number})],Co.prototype,`valveProtectionInterval`,void 0),Co=R([E(`rs-settings-valve`)],Co),T(),k(),z();var wo=class extends w{constructor(...e){super(...e),this.label=``,this.icon=``,this.confirmMessage=``,this.confirmHeading=``,this.confirmLabel=``,this.disabled=!1,this.destructive=!1,this.accessibleLabel=``,this._asking=!1}static{this.styles=[L,l`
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
    `]}render(){return x`
      <button
        type="button"
        class="confirm-btn ${this.destructive?`destructive`:``}"
        ?disabled=${this.disabled}
        aria-label=${this.accessibleLabel||C}
        @click=${this._onClick}
      >
        ${this.icon?x`<ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon>`:C}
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
    `}_onClick(){this.disabled||(this.confirmMessage?this._asking=!0:this._fire())}_onConfirm(){this._asking=!1,this._fire()}_fire(){this.dispatchEvent(new CustomEvent(`confirmed`,{bubbles:!0,composed:!0}))}};R([D({type:String})],wo.prototype,`label`,void 0),R([D({type:String})],wo.prototype,`icon`,void 0),R([D({type:String})],wo.prototype,`confirmMessage`,void 0),R([D({type:String})],wo.prototype,`confirmHeading`,void 0),R([D({type:String})],wo.prototype,`confirmLabel`,void 0),R([D({type:Boolean})],wo.prototype,`disabled`,void 0),R([D({type:Boolean})],wo.prototype,`destructive`,void 0),R([D({type:String})],wo.prototype,`accessibleLabel`,void 0),R([O()],wo.prototype,`_asking`,void 0),wo=R([E(`rs-confirm-button`)],wo),T(),k(),z();function To(e,t){if(e.members.length===0)return`compressor.draft_no_members`;let n=t.filter(t=>t!==e);if(e.members.some(e=>n.some(t=>t.members.includes(e))))return`error.duplicate_member`;let r=e.master_entity;if(r){if(e.members.includes(r))return`error.master_in_members`;if(n.some(e=>e.members.includes(r)))return`error.master_is_other_member`;if(n.some(e=>e.master_entity===r))return`error.duplicate_master`}return null}var Eo=class extends J{constructor(...e){super(...e),this.compressorGroups=[],this._memberFilter=e=>{let t=e.entity_id;if(t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`))return!1;for(let e of this.compressorGroups)if(e.members.includes(t)||e.master_entity===t)return!1;return!0},this._masterFilter=e=>{let t=e.entity_id;if(t.substring(t.indexOf(`.`)+1).startsWith(`thermalaccountant_`))return!1;for(let e of this.compressorGroups)if(e.members.includes(t)||e.master_entity===t)return!1;return!0}}static{this.styles=[...J.settingsBaseStyles,En,$n,l`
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
    `]}render(){let e=this.hass.language,t=this.compressorGroups;return x`
      ${t.map((e,t)=>this._renderGroup(e,t))}
      <div class="settings-section ${t.length?``:`first`}">
        <rs-list-row
          clickable
          plain-icon
          variant="primary"
          icon="mdi:plus"
          .heading=${A(`compressor.add_group`,e)}
          .secondary=${t.length?``:A(`compressor.no_groups`,e)}
          @row-click=${this._addGroup}
        ></rs-list-row>
      </div>
    `}_renderGroup(e,t){let n=this.hass.language,r=e.name||`#${t+1}`;return x`
      <section class="settings-section group ${t===0?`first`:``}" aria-label=${r}>
        ${this._renderProblem(e)}
        <ha-textfield
          .value=${e.name}
          .label=${A(`compressor.group_name`,n)}
          @change=${e=>{let n=e.target.value;this._updateGroup(t,`name`,n)}}
        ></ha-textfield>

        <span class="field-label">${A(`compressor.members`,n)}</span>
        ${e.members.length>0?x`<div class="members">
                ${e.members.map(e=>this._renderMember(e,t))}
              </div>`:C}
        <ha-entity-picker
          .hass=${this.hass}
          .value=${``}
          .includeDomains=${[`climate`]}
          .entityFilter=${this._memberFilter}
          @value-changed=${e=>{let n=e.detail?.value??``;if(!n)return;let r=[...this.compressorGroups];r[t]={...r[t],members:[...r[t].members,n]},this._fireGroups(r);let i=e.target;i&&(i.value=``)}}
        ></ha-entity-picker>
        <span class="field-hint">${A(`compressor.members_hint`,n)}</span>

        <div class="threshold-grid">
          <rs-number-field
            .label=${A(`compressor.min_run`,n)}
            .suffix=${A(`compressor.min_run_suffix`,n)}
            .hint=${A(`compressor.min_run_hint`,n)}
            .min=${1}
            .max=${60}
            .value=${e.min_run_minutes}
            @value-changed=${e=>this._updateGroup(t,`min_run_minutes`,e.detail.value)}
          ></rs-number-field>
          <rs-number-field
            .label=${A(`compressor.min_off`,n)}
            .suffix=${A(`compressor.min_off_suffix`,n)}
            .hint=${A(`compressor.min_off_hint`,n)}
            .min=${1}
            .max=${30}
            .value=${e.min_off_minutes}
            @value-changed=${e=>this._updateGroup(t,`min_off_minutes`,e.detail.value)}
          ></rs-number-field>
        </div>

        <span class="field-label">${A(`compressor.master_entity`,n)}</span>
        <ha-entity-picker
          .hass=${this.hass}
          .value=${e.master_entity||``}
          .includeDomains=${[`climate`]}
          .entityFilter=${this._masterFilter}
          @value-changed=${e=>{this._updateGroup(t,`master_entity`,e.detail?.value??``)}}
        ></ha-entity-picker>
        <span class="field-hint">${A(`compressor.master_entity_hint`,n)}</span>

        <rs-list-row
          switch
          wrap
          .heading=${A(`compressor.enforce_uniform_mode`,n)}
          .secondary=${A(`compressor.enforce_uniform_mode_hint`,n)}
          .checked=${e.enforce_uniform_mode||!1}
          @toggle-changed=${e=>{this._updateGroup(t,`enforce_uniform_mode`,e.detail)}}
        ></rs-list-row>

        ${e.master_entity||e.enforce_uniform_mode?x`
                <ha-select
                  .label=${A(`compressor.conflict_resolution`,n)}
                  .value=${e.conflict_resolution||`heating_priority`}
                  .options=${[{value:`heating_priority`,label:A(`compressor.conflict_heating_priority`,n)},{value:`cooling_priority`,label:A(`compressor.conflict_cooling_priority`,n)},{value:`majority`,label:A(`compressor.conflict_majority`,n)},{value:`outdoor_temp`,label:A(`compressor.conflict_outdoor_temp`,n)}]}
                  @selected=${e=>{let n=Gn(e);n&&this._updateGroup(t,`conflict_resolution`,n)}}
                  @closed=${e=>e.stopPropagation()}
                  fixedMenuPosition
                >
                </ha-select>
                <span class="field-hint">
                  ${A(`compressor.conflict_resolution_hint`,n)}
                </span>
              `:C}

        <ha-entity-picker
          .hass=${this.hass}
          .value=${e.action_script||``}
          .includeDomains=${[`script`]}
          .label=${A(`compressor.action_script`,n)}
          @value-changed=${e=>{this._updateGroup(t,`action_script`,e.detail?.value??``)}}
        ></ha-entity-picker>
        <span class="field-hint">${A(`compressor.action_script_hint`,n)}</span>

        <div class="delete-row">
          <rs-confirm-button
            destructive
            icon="mdi:delete-outline"
            .label=${A(`compressor.delete`,n)}
            .accessibleLabel=${`${A(`compressor.delete`,n)}: ${r}`}
            .confirmMessage=${A(`compressor.delete_confirm`,n).replace(`{name}`,r)}
            @confirmed=${()=>{this._fireGroups(this.compressorGroups.filter((e,n)=>n!==t))}}
          ></rs-confirm-button>
        </div>
      </section>
    `}_renderMember(e,t){let n=this.hass.language,r=this.hass.states[e],i=r?.attributes?.friendly_name||e,a=this.hass.entities[e]?.area_id,o=a?this.hass.areas[a]?.name:void 0;return x`
      <rs-list-row
        icon=${r?.attributes?.icon||`mdi:air-conditioner`}
        .heading=${i}
        .secondary=${r?o??``:A(`detail.devices.unavailable`,n)}
      >
        <rs-icon-button
          slot="end"
          icon="mdi:close"
          .label=${A(`common.remove_named`,n,{name:i})}
          @click=${()=>{let n=[...this.compressorGroups];n[t]={...n[t],members:n[t].members.filter(t=>t!==e)},this._fireGroups(n)}}
        ></rs-icon-button>
      </rs-list-row>
    `}_renderProblem(e){let t=To(e,this.compressorGroups);if(!t)return C;let n=this.hass.language;return t===`compressor.draft_no_members`?x`<p class="draft-note">${A(t,n)}</p>`:x`<p class="rs-alert" role="alert">
      ${A(`settings.save_error`,n,{error:A(t,n)})}
    </p>`}_updateGroup(e,t,n){let r=[...this.compressorGroups];r[e]={...r[e],[t]:n},this._fireGroups(r)}_addGroup(){this._fireGroups([...this.compressorGroups,{id:self.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:``,members:[],min_run_minutes:15,min_off_minutes:5,master_entity:``,conflict_resolution:`heating_priority`,action_script:``,enforce_uniform_mode:!1}])}_fireGroups(e){this._fire(`compressorGroups`,e)}};R([D({attribute:!1})],Eo.prototype,`hass`,void 0),R([D({type:Array})],Eo.prototype,`compressorGroups`,void 0),Eo=R([E(`rs-settings-compressor`)],Eo),T(),k(),z();var Do=`__keep__`,Oo=class extends J{constructor(...e){super(...e),this.coilDryEnabled=!1,this.coilDryMinutes=20,this.coilDryMode=`fan_only`,this.coilDryFanMode=`low`,this.coilDryMinCoolingMinutes=10,this.coilDryDrainMinutes=0,this.availableFanModes=[]}_numberField(e,t,n,r,i,a,o){let s=this.hass.language;return x`
      <rs-number-field
        .label=${A(n,s)}
        .suffix=${A(r,s)}
        .hint=${A(i,s)}
        .min=${a}
        .max=${o}
        .value=${t}
        @value-changed=${t=>this._fire(e,t.detail.value)}
      ></rs-number-field>
    `}render(){let e=this.hass.language,t=this.availableFanModes.length?this.availableFanModes:[`low`,`medium`,`high`].map(e=>({value:e,label:Fi(this.hass,e)}));return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`coil_dry.switch`,e)}
          .secondary=${A(`coil_dry.hint`,e)}
          .checked=${this.coilDryEnabled}
          @toggle-changed=${e=>this._fire(`coilDryEnabled`,e.detail)}
        ></rs-list-row>
      </div>

      ${this.coilDryEnabled?x`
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
                    .label=${A(`coil_dry.fan_mode_label`,e)}
                    .value=${this.coilDryFanMode===``?Do:this.coilDryFanMode}
                    .options=${[{value:Do,label:A(`coil_dry.fan_mode_keep`,e)},...t]}
                    @selected=${e=>{let t=Gn(e),n=this.coilDryFanMode===``?Do:this.coilDryFanMode;t&&t!==n&&this._fire(`coilDryFanMode`,t===Do?``:t)}}
                    @closed=${e=>e.stopPropagation()}
                    fixedMenuPosition
                  >
                    <ha-list-item value="${Do}"
                      >${A(`coil_dry.fan_mode_keep`,e)}</ha-list-item
                    >
                    ${t.map(e=>x`<ha-list-item value=${e.value}>${e.label}</ha-list-item>`)}
                  </ha-select>
                  <span class="field-hint">${A(`coil_dry.fan_mode_hint`,e)}</span>
                </div>

                <div>
                  <span class="field-label">${A(`coil_dry.mode_label`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${A(`coil_dry.mode_label`,e)}
                    .options=${[{value:`fan_only`,label:A(`coil_dry.mode_fan_only`,e)},{value:`dry`,label:A(`coil_dry.mode_dry`,e)}]}
                    .value=${this.coilDryMode}
                    @value-changed=${e=>{let t=e.detail.value;t&&t!==this.coilDryMode&&this._fire(`coilDryMode`,t)}}
                  ></rs-segmented>
                  ${this.coilDryMode===`dry`?x`<span class="field-hint warning"
                          >${A(`coil_dry.mode_dry_warning`,e)}</span
                        >`:C}
                </div>
              </div>
            `:C}
    `}static{this.styles=[J.settingsBaseStyles,l`
      .field-hint.warning {
        color: var(--rs-warn-text);
      }
    `]}};R([D({attribute:!1})],Oo.prototype,`hass`,void 0),R([D({type:Boolean})],Oo.prototype,`coilDryEnabled`,void 0),R([D({type:Number})],Oo.prototype,`coilDryMinutes`,void 0),R([D({type:String})],Oo.prototype,`coilDryMode`,void 0),R([D({type:String})],Oo.prototype,`coilDryFanMode`,void 0),R([D({type:Number})],Oo.prototype,`coilDryMinCoolingMinutes`,void 0),R([D({type:Number})],Oo.prototype,`coilDryDrainMinutes`,void 0),R([D({attribute:!1})],Oo.prototype,`availableFanModes`,void 0),Oo=R([E(`rs-settings-coil-dry`)],Oo),T(),k(),z();var ko=[`stored_water_heater`,`instantaneous_water_heater`,`gas_appliance`,`refrigeration`],Ao=class extends J{constructor(...e){super(...e),this.devices=[],this.gasText=`[]`,this.sync=null,this.status=``,this.loading=!0}firstUpdated(){this._load()}async _load(){this.loading=!0;try{let e=await this.hass.callWS({type:`thermalaccountant/get_settings`}),t=e.settings.heat_source_devices||[];this.devices=t.map(e=>({...e,parameters:e.parameters||{},entities:e.entities||{}})),this.gasText=JSON.stringify(e.settings.gas_sources||[],null,2);let n=await this.hass.callWS({type:`thermalaccountant/heat_sources/get`});this.sync=n.sync}catch(e){this.status=String(e)}finally{this.loading=!1}}_update(e,t){this.devices=this.devices.map((n,r)=>r===e?{...n,...t}:n)}_jsonField(e,t,n){try{let r=JSON.parse(n||`{}`);r&&typeof r==`object`&&!Array.isArray(r)?(this._update(e,{[t]:r}),this.status=``):this.status=A(`heat_sources.invalid_json`,this.hass.language)}catch(e){this.status=String(e)}}_add(){let e=this.devices.length+1;this.devices=[...this.devices,{source_id:`heat_source_${e}`,name:`Heat source ${e}`,area_id:``,model:`stored_water_heater`,parameters:{},entities:{}}]}async _save(){let e;try{if(e=JSON.parse(this.gasText||`[]`),!Array.isArray(e))throw Error(`gas_sources must be a list`)}catch(e){this.status=String(e);return}try{await this.hass.callWS({type:`thermalaccountant/save_settings`,heat_source_devices:this.devices,gas_sources:e}),this.status=A(`heat_sources.saved`,this.hass.language),await this._load()}catch(e){this.status=String(e)}}async _toggleSync(e){try{this.sync=await this.hass.callWS({type:`thermalaccountant/config_sync/set`,enabled:e})}catch(e){this.status=String(e)}}async _resolve(e,t){try{this.sync=await this.hass.callWS({type:`thermalaccountant/config_sync/resolve`,block_id:e,value:t})}catch(e){this.status=String(e)}}render(){let e=this.hass.language;return this.loading?x`<p class="note">${A(`common.loading`,e)}</p>`:x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`heat_sources.sync`,e)}
          .secondary=${A(`heat_sources.sync_hint`,e)}
          .checked=${!!this.sync?.enabled}
          @toggle-changed=${e=>void this._toggleSync(e.detail)}
        ></rs-list-row>
        ${this.sync?x`<p class="note">
                ${A(`heat_sources.pending`,e,{count:this.sync.pending})}
              </p>`:C}
        ${(this.sync?.blocks||[]).filter(e=>e.conflict).map(t=>x`
              <div class="stack conflict">
                <strong>${t.block_id}</strong>
                <button @click=${()=>void this._resolve(t.block_id,t.conflict.local_value)}>
                  ${A(`heat_sources.keep_local`,e)}
                </button>
                ${t.conflict.operations.map(n=>x`
                    <button @click=${()=>void this._resolve(t.block_id,n.value)}>
                      ${A(`heat_sources.use_from`,e,{origin:n.origin})}
                    </button>
                  `)}
              </div>
            `)}
      </div>

      <div class="settings-section">
        <h3 class="section-title">${A(`heat_sources.devices`,e)}</h3>
        <div class="stack">
          ${this.devices.map((t,n)=>x`
              <div class="device">
                <label class="field-label">
                  ${A(`heat_sources.type`,e)}
                  <select
                    .value=${t.model}
                    @change=${e=>this._update(n,{model:e.target.value})}
                  >
                    ${ko.map(e=>x`<option .value=${e} ?selected=${t.model===e}>${e}</option>`)}
                  </select>
                </label>
                <label class="field-label">
                  ${A(`heat_sources.id`,e)}
                  <input
                    .value=${t.source_id}
                    @change=${e=>this._update(n,{source_id:e.target.value})}
                  />
                </label>
                <label class="field-label">
                  ${A(`heat_sources.name`,e)}
                  <input
                    .value=${t.name}
                    @change=${e=>this._update(n,{name:e.target.value})}
                  />
                </label>
                <label class="field-label">
                  ${A(`heat_sources.area`,e)}
                  <input
                    .value=${t.area_id}
                    @change=${e=>this._update(n,{area_id:e.target.value})}
                  />
                </label>
                <label class="field-label">
                  ${A(`heat_sources.parameters`,e)}
                  <textarea
                    .value=${JSON.stringify(t.parameters,null,2)}
                    @change=${e=>this._jsonField(n,`parameters`,e.target.value)}
                  ></textarea>
                </label>
                <label class="field-label">
                  ${A(`heat_sources.entities`,e)}
                  <textarea
                    .value=${JSON.stringify(t.entities,null,2)}
                    @change=${e=>this._jsonField(n,`entities`,e.target.value)}
                  ></textarea>
                </label>
                <button @click=${()=>this.devices=this.devices.filter((e,t)=>t!==n)}>
                  ${A(`heat_sources.remove`,e)}
                </button>
              </div>
            `)}
        </div>
        <button @click=${this._add}>${A(`heat_sources.add`,e)}</button>
      </div>

      <div class="settings-section">
        <h3 class="section-title">${A(`heat_sources.gas_sources`,e)}</h3>
        <textarea .value=${this.gasText} @change=${e=>this.gasText=e.target.value}></textarea>
      </div>

      <div class="settings-section">
        <button @click=${()=>void this._save()}>${A(`heat_sources.save`,e)}</button>
        ${this.status?x`<p class="note">${this.status}</p>`:C}
      </div>
    `}static{this.styles=[...J.settingsBaseStyles]}};R([D({attribute:!1})],Ao.prototype,`hass`,void 0),R([O()],Ao.prototype,`devices`,void 0),R([O()],Ao.prototype,`gasText`,void 0),R([O()],Ao.prototype,`sync`,void 0),R([O()],Ao.prototype,`status`,void 0),R([O()],Ao.prototype,`loading`,void 0),Ao=R([E(`rs-settings-heat-sources`)],Ao),T(),k(),z();var jo=[{f_rsi:.65,key:`mold.insulation_poor`},{f_rsi:.8,key:`mold.insulation_standard`},{f_rsi:.9,key:`mold.insulation_good`}],Mo=class extends J{constructor(...e){super(...e),this.moldDetectionEnabled=!1,this.moldHumidityThreshold=70,this.moldFRsi=.8,this.moldSustainedMinutes=30,this.moldPreventionEnabled=!1,this.moldPreventionIntensity=`medium`}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`mold.detection`,e)}
          .secondary=${A(`mold.detection_desc`,e)}
          .checked=${this.moldDetectionEnabled}
          @toggle-changed=${e=>this._fire(`moldDetectionEnabled`,e.detail)}
        ></rs-list-row>
        ${this.moldDetectionEnabled?x`
                <div class="threshold-grid sub">
                  <rs-number-field
                    .label=${A(`mold.threshold`,e)}
                    suffix="%"
                    .hint=${A(`mold.threshold_hint`,e)}
                    .min=${50}
                    .max=${90}
                    .value=${this.moldHumidityThreshold}
                    @value-changed=${e=>this._fire(`moldHumidityThreshold`,e.detail.value)}
                  ></rs-number-field>
                  <rs-number-field
                    .label=${A(`mold.sustained`,e)}
                    suffix="min"
                    .hint=${A(`mold.sustained_hint`,e)}
                    .min=${5}
                    .max=${120}
                    .value=${this.moldSustainedMinutes}
                    @value-changed=${e=>this._fire(`moldSustainedMinutes`,e.detail.value)}
                  ></rs-number-field>
                </div>
              `:C}
      </div>

      <div class="settings-section">
        <rs-list-row
          switch
          wrap
          .heading=${A(`mold.prevention`,e)}
          .secondary=${A(`mold.prevention_desc`,e)}
          .checked=${this.moldPreventionEnabled}
          @toggle-changed=${e=>this._fire(`moldPreventionEnabled`,e.detail)}
        ></rs-list-row>
        ${this.moldPreventionEnabled?x`
                <div class="sub">
                  <span class="field-label">${A(`mold.intensity`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${A(`mold.intensity`,e)}
                    .options=${[`light`,`medium`,`strong`].map((t,n)=>({value:t,label:A(`mold.intensity_${t}`,e,{delta:M(I(n+1,this.hass),0,1),unit:P(this.hass)})}))}
                    .value=${this.moldPreventionIntensity}
                    @value-changed=${e=>{let t=e.detail.value;t&&t!==this.moldPreventionIntensity&&this._fire(`moldPreventionIntensity`,t)}}
                  ></rs-segmented>
                  <span class="field-hint">${A(`mold.intensity_hint`,e)}</span>
                </div>
              `:C}
      </div>

      ${this.moldDetectionEnabled||this.moldPreventionEnabled?x`
              <div class="settings-section">
                <div>
                  <span class="field-label">${A(`mold.insulation`,e)}</span>
                  <rs-segmented
                    wrap
                    .label=${A(`mold.insulation`,e)}
                    .options=${jo.map(t=>({value:String(t.f_rsi),label:A(t.key,e)}))}
                    .value=${this._insulationValue()}
                    @value-changed=${e=>{let t=parseFloat(e.detail.value);!isNaN(t)&&t!==this.moldFRsi&&this._fire(`moldFRsi`,t)}}
                  ></rs-segmented>
                  <span class="field-hint">${A(`mold.insulation_hint`,e)}</span>
                </div>
              </div>
            `:C}
    `}_insulationValue(){let e=jo.reduce((e,t)=>Math.abs(t.f_rsi-this.moldFRsi)<Math.abs(e.f_rsi-this.moldFRsi)?t:e);return String(e.f_rsi)}static{this.styles=[J.settingsBaseStyles,l`
      .sub {
        margin-top: var(--rs-space-3);
      }
    `]}};R([D({attribute:!1})],Mo.prototype,`hass`,void 0),R([D({type:Boolean})],Mo.prototype,`moldDetectionEnabled`,void 0),R([D({type:Number})],Mo.prototype,`moldHumidityThreshold`,void 0),R([D({type:Number})],Mo.prototype,`moldFRsi`,void 0),R([D({type:Number})],Mo.prototype,`moldSustainedMinutes`,void 0),R([D({type:Boolean})],Mo.prototype,`moldPreventionEnabled`,void 0),R([D({type:String})],Mo.prototype,`moldPreventionIntensity`,void 0),Mo=R([E(`rs-settings-mold`)],Mo);function No(e){return e.replace(/\u00df/g,`ss`).normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/['’]+/g,``).toLowerCase().replace(/[^a-z0-9]+/g,`_`).replace(/^_+|_+$/g,``)}function Po(e,t){let n=e.states[t]?.attributes?.friendly_name;if(typeof n==`string`&&n)return n;let r=t.replace(/^notify\./,``),i=r.match(/^mobile_app_(.+)$/)?.[1];if(i)for(let t of Object.values(e.devices??{})){let e=t.name_by_user||t.name;if(e&&No(e)===i)return e}return r}function Fo(e){return/^notify\.mobile_app_/.test(e)?`mdi:cellphone`:`mdi:bell-outline`}T(),k(),z();var Io=class extends J{constructor(...e){super(...e),this.notificationsEnabled=!0,this.notificationTargets=[],this.notificationCooldown=60,this.moldDetectionEnabled=!1,this.moldPreventionEnabled=!1,this.moldPreventionNotify=!1}render(){let e=this.hass.language;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`notifications.enabled`,e)}
          .secondary=${A(`notifications.enabled_hint`,e)}
          .checked=${this.notificationsEnabled}
          @toggle-changed=${e=>this._fire(`moldNotificationsEnabled`,e.detail)}
        ></rs-list-row>
        ${this.notificationsEnabled&&!this.moldDetectionEnabled?this._renderMoldOff():C}
      </div>

      ${this.notificationsEnabled?x`
              <div class="settings-section stack">
                <div>
                  <h3 class="section-title">${A(`notifications.recipients`,e)}</h3>
                  <p class="note">${A(`notifications.desc`,e)}</p>
                </div>
                ${this.notificationTargets.length?x`<div class="target-list">
                        ${this.notificationTargets.map((e,t)=>this._renderTarget(e,t))}
                      </div>`:C}
                <div>
                  <ha-entity-picker
                    .hass=${this.hass}
                    .value=${``}
                    .includeDomains=${[`notify`]}
                    .entityFilter=${e=>!this.notificationTargets.some(t=>t.entity_id===e.entity_id)}
                    .label=${A(`notifications.add_target_label`,e)}
                    allow-custom-entity
                    @value-changed=${e=>{let t=e.detail?.value??``;if(!t)return;this._fire(`moldNotificationTargets`,[...this.notificationTargets,{entity_id:t,person_entity:``,notify_when:`always`}]);let n=e.target;n&&(n.value=``)}}
                  ></ha-entity-picker>
                  <span class="field-hint">${A(`notifications.add_target_hint`,e)}</span>
                </div>
              </div>

              <div class="settings-section">
                <div class="threshold-grid">
                  <rs-number-field
                    .label=${A(`notifications.cooldown`,e)}
                    suffix="min"
                    .hint=${A(`notifications.cooldown_hint`,e)}
                    .min=${10}
                    .max=${1440}
                    .value=${this.notificationCooldown}
                    @value-changed=${e=>this._fire(`moldNotificationCooldown`,e.detail.value)}
                  ></rs-number-field>
                </div>

                ${this.moldPreventionEnabled?x`
                        <rs-list-row
                          class="prevention-row"
                          switch
                          wrap
                          .heading=${A(`notifications.mold_prevention_notify`,e)}
                          .secondary=${A(`notifications.mold_prevention_notify_hint`,e)}
                          .checked=${this.moldPreventionNotify}
                          @toggle-changed=${e=>this._fire(`moldPreventionNotify`,e.detail)}
                        ></rs-list-row>
                      `:C}
              </div>
            `:C}
    `}_renderTarget(e,t){let n=this.hass.language,r=e.entity_id?Po(this.hass,e.entity_id):A(`notifications.target_unnamed`,n),i=e.notify_when===`home_only`,a=e=>{let n=[...this.notificationTargets];n[t]={...n[t],...e},this._fire(`moldNotificationTargets`,n)};return x`<div class="target">
      <div class="target-head">
        <ha-icon .icon=${Fo(e.entity_id)} aria-hidden="true"></ha-icon>
        <div class="target-name">
          <span>${r}</span>
          ${e.entity_id&&r!==e.entity_id.replace(/^notify\./,``)?x`<small>${e.entity_id}</small>`:C}
        </div>
        <rs-icon-button
          size="sm"
          icon="mdi:close"
          .label=${A(`common.remove_named`,n,{name:r})}
          @click=${()=>this._fire(`moldNotificationTargets`,this.notificationTargets.filter((e,n)=>n!==t))}
        ></rs-icon-button>
      </div>
      <rs-segmented
        wrap
        size="sm"
        .label=${A(`notifications.target_when_label`,n,{name:r})}
        .options=${[{value:`always`,label:A(`notifications.target_when_always`,n)},{value:`home_only`,label:A(`notifications.target_when_home`,n)}]}
        .value=${i?`home_only`:`always`}
        @value-changed=${t=>{let n=t.detail.value;n&&n!==e.notify_when&&a({notify_when:n})}}
      ></rs-segmented>
      ${i?x`<div>
              <ha-entity-picker
                .hass=${this.hass}
                .value=${e.person_entity}
                .includeDomains=${[`person`]}
                .label=${A(`notifications.target_person`,n)}
                @value-changed=${e=>a({person_entity:e.detail?.value??``})}
              ></ha-entity-picker>
              ${e.person_entity?C:x`<span class="field-hint"
                      >${A(`notifications.target_person_missing`,n)}</span
                    >`}
            </div>`:C}
    </div>`}_renderMoldOff(){let e=this.hass.language;return x`<div class="mold-off">
      <p class="hint">
        ${A(this.moldPreventionEnabled&&this.moldPreventionNotify?`notifications.mold_off_prevention`:`notifications.mold_off`,e)}
      </p>
      <rs-list-row
        href="/thermalaccountant/settings/mold"
        chevron
        icon="mdi:water-alert"
        .heading=${A(`mold.title`,e)}
        @click=${this._onMoldClick}
      ></rs-list-row>
    </div>`}_onMoldClick(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this.dispatchEvent(new CustomEvent(`settings-category-changed`,{detail:{category:`mold`},bubbles:!0,composed:!0})))}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],Io.prototype,`hass`,void 0),R([D({type:Boolean})],Io.prototype,`notificationsEnabled`,void 0),R([D({type:Array})],Io.prototype,`notificationTargets`,void 0),R([D({type:Number})],Io.prototype,`notificationCooldown`,void 0),R([D({type:Boolean})],Io.prototype,`moldDetectionEnabled`,void 0),R([D({type:Boolean})],Io.prototype,`moldPreventionEnabled`,void 0),R([D({type:Boolean})],Io.prototype,`moldPreventionNotify`,void 0),Io=R([E(`rs-settings-notifications`)],Io),T(),k(),z();var Lo={outdoor:`settings.learning_state.outdoor`,paused:`settings.learning_state.paused`,waiting:`settings.learning_state.waiting`,no_data:`settings.learning_state.no_data`,learning:`settings.learning_state.learning`,ready:`settings.learning_state.ready`,managed:`settings.learning_state.managed`,simple:`settings.learning_state.simple`},Ro=class extends J{constructor(...e){super(...e),this.rooms={},this.learningDisabledRooms=[],this.controlMode=`rhc`,this._boosted={},this._boostTarget=null,this._boostBusy=!1,this._boostError=``,this._boostLearning=async()=>{let e=this._boostTarget;if(!e)return;let t=this.hass.language;this._boostBusy=!0,this._boostError=``;try{let n=await this.hass.callWS({type:`thermalaccountant/model/boost_learning`,area_id:e.areaId});this._boosted={...this._boosted,[e.areaId]:n.n_observations},this._boostTarget=null,Qi(this,A(`settings.boost_done`,t,{room:e.name}),t)}catch(e){this._boostError=V(e,A(`error.unknown`,t),t)}finally{this._boostBusy=!1}}}render(){let e=this.hass.language,t=Object.entries(this.rooms).map(([e,t])=>({areaId:e,config:t,name:t.display_name||this.hass.areas?.[e]?.name||e})).sort((e,t)=>e.name.localeCompare(t.name)),n=Sn(this.rooms),r=this.learningDisabledRooms.filter(e=>n.includes(e)).length,i=n.length===0||r<n.length;return x`
      <div class="settings-section first">
        <rs-list-row
          switch
          wrap
          .heading=${A(`settings.learning_switch`,e)}
          .secondary=${A(`settings.learning_hint`,e)}
          .checked=${i}
          @toggle-changed=${e=>this._fire(`learningDisabledRooms`,e.detail?[]:n)}
        ></rs-list-row>
      </div>

      <div class="settings-section">
        <h3 class="section-title">
          ${A(`settings.learning_rooms`,e)}${r>0?` · ${r} ${A(r===1?`settings.learning_room_paused`:`settings.learning_rooms_paused`,e)}`:C}
        </h3>
        ${t.length?t.map(e=>this._renderRoom(e.areaId,e.name,e.config)):x`<p class="note">${A(`settings.summary.learning_no_rooms`,e)}</p>`}
      </div>

      <div class="settings-section">
        <span class="field-label">${A(`settings.boost_title`,e)}</span>
        <p class="note">
          ${A(`settings.boost_hint`,e)}
          <a href="/thermalaccountant/settings/reset">${A(`settings.reset_title`,e)}</a>
        </p>
      </div>

      <rs-confirm-dialog
        .open=${this._boostTarget!==null}
        icon="mdi:school-outline"
        .heading=${this._boostTarget?A(`settings.boost_room`,e,{room:this._boostTarget.name}):``}
        .message=${A(`settings.boost_confirm`,e)}
        .confirmLabel=${A(`settings.boost_title`,e)}
        .destructive=${!1}
        .busy=${this._boostBusy}
        .error=${this._boostError}
        @cancel=${()=>{this._boostTarget=null,this._boostError=``}}
        @confirm=${this._boostLearning}
      ></rs-confirm-dialog>
    `}_renderRoom(e,t,n){let r=this.hass.language,i=this.learningDisabledRooms.includes(e),a=Cn(n,i,this.controlMode),o=N(Math.round((n.live?.confidence??0)*100)),s=A(Lo[a],r,{confidence:o}),c=i?null:wn(n.live?.boost_applied_at??this._boosted[e],n.live?.n_observations),l=c==null?C:x`<span slot="secondary" class="boost"
            >${A(`learning.boost_active`,r,{time:Ot(c*60,r)})}</span
          >`;if(a===`outdoor`)return x`<rs-list-row .heading=${t} .secondary=${s}></rs-list-row>`;let u=(a===`learning`||a===`ready`||a===`managed`||a===`simple`)&&c==null;return x`<rs-list-row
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
        .label=${A(`settings.boost_room`,r,{room:t})}
        .disabled=${!u}
        @click=${()=>{u&&(this._boostError=``,this._boostTarget={areaId:e,name:t})}}
      ></rs-icon-button>
    </rs-list-row>`}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],Ro.prototype,`hass`,void 0),R([D({attribute:!1})],Ro.prototype,`rooms`,void 0),R([D({type:Array})],Ro.prototype,`learningDisabledRooms`,void 0),R([D({type:String})],Ro.prototype,`controlMode`,void 0),R([O()],Ro.prototype,`_boosted`,void 0),R([O()],Ro.prototype,`_boostTarget`,void 0),R([O()],Ro.prototype,`_boostBusy`,void 0),R([O()],Ro.prototype,`_boostError`,void 0),Ro=R([E(`rs-settings-learning`)],Ro),T(),k(),z();var zo={l1:`settings.model_level_1`,l2:`settings.model_level_2`,agg:`settings.model_level_3`,src:`settings.model_level_3_src`,joint:`settings.model_level_6`},Bo=class extends J{constructor(...e){super(...e),this.rooms={},this.modelComplexity=3,this._ladders={},this._loading=!1,this._error=``}firstUpdated(){this._fetch()}async _fetch(){this._loading=!0,this._error=``;try{let e=await this.hass.callWS({type:`thermalaccountant/model/ladder`});this._ladders=e.rooms??{}}catch(e){this._error=V(e,A(`error.unknown`,this.hass.language),this.hass.language)}finally{this._loading=!1}}async _setRoomCeiling(e,t){let n=this.hass.language,r=t===``?null:Number(t);try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e,model_complexity_max:r}),Qi(this,A(`settings.model_override_saved`,n),n)}catch(e){Qi(this,V(e,A(`error.unknown`,n),n),n)}this._fetch()}render(){let e=this.hass.language,t=Object.keys(this._ladders),n=e=>this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e,r=`settings.model_ceiling_hint_${this.modelComplexity}`;return x`
      <div class="settings-section first">
        <span class="field-label">${A(`settings.model_ceiling`,e)}</span>
        <rs-segmented
          .label=${A(`settings.model_ceiling`,e)}
          .options=${[{value:`1`,label:A(`settings.model_level_1`,e),icon:`mdi:speedometer-slow`},{value:`2`,label:A(`settings.model_level_2`,e),icon:`mdi:speedometer-medium`},{value:`3`,label:A(`settings.model_level_3`,e),icon:`mdi:speedometer`},{value:`4`,label:A(`settings.model_level_4`,e),icon:`mdi:wall`},{value:`5`,label:A(`settings.model_level_5`,e),icon:`mdi:heat-wave`},{value:`6`,label:A(`settings.model_level_6`,e),icon:`mdi:home-group`},{value:`7`,label:A(`settings.model_level_7`,e),icon:`mdi:weather-windy`}]}
          .value=${String(this.modelComplexity)}
          @value-changed=${e=>this._fire(`modelComplexity`,Number(e.detail.value))}
        ></rs-segmented>
        <p class="hint">${A(r,e)}</p>
        <p class="hint">${A(`settings.model_auto_hint`,e)}</p>
      </div>

      ${this._error?x`<div class="settings-section"><p class="hint error">${this._error}</p></div>`:C}
      ${t.length===0?x`<div class="settings-section">
              <p class="hint">
                ${this._loading?A(`settings.model_loading`,e):A(`settings.model_none`,e)}
              </p>
            </div>`:x`
              <div class="settings-section">
                ${Object.entries(this._ladders).map(([t,r])=>{let i=this.rooms[t],a=r.levels.filter(e=>e.status!==`not built`),o=e=>{let t=r.levels.find(t=>t.id===e);return t&&t.level===7?`settings.model_level_7`:t&&t.level===5?`settings.model_level_5`:t&&t.level===4?`settings.model_level_4`:zo[e]??`settings.model_level_3`};return x`
                    <div class="ladder-room">
                      <div class="ladder-room-head">
                        <span class="ladder-name">${n(t)}</span>
                        <span class="ladder-served">
                          ${A(`settings.model_serving`,e)}:
                          <strong>${A(o(r.served),e)}</strong>
                          ${r.joint_served?x`<strong> + ${A(`settings.model_level_6`,e)}</strong>`:C}
                          ${r.best_fit&&r.best_fit!==r.served?x`<span class="ladder-best"
                                  >· ${A(`settings.model_best`,e)}:
                                  ${A(o(r.best_fit),e)}</span
                                >`:C}
                        </span>
                        <select
                          aria-label=${A(`settings.model_override`,e)}
                          @change=${e=>this._setRoomCeiling(t,e.target.value)}
                        >
                          <option value="" ?selected=${i?.model_complexity_max==null}>
                            ${A(`settings.model_override_auto`,e)}
                          </option>
                          ${[1,2,3,4,5,6,7].map(t=>x`<option
                                value=${String(t)}
                                ?selected=${i?.model_complexity_max===t}
                              >
                                ${A(`settings.model_level_${t}`,e)}
                              </option>`)}
                        </select>
                      </div>
                      ${a.length===0?x`<p class="hint">${A(`settings.model_none`,e)}</p>`:x`
                              <table class="ladder-table">
                                <thead>
                                  <tr>
                                    <th>${A(`settings.model_level`,e)}</th>
                                    <th>${A(`settings.model_channels`,e)}</th>
                                    <th class="num">${A(`settings.model_mae`,e)}</th>
                                    <th class="num">${A(`settings.model_r2`,e)}</th>
                                    <th class="num">${A(`settings.model_samples`,e)}</th>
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
                  .label=${A(`settings.model_refresh`,e)}
                  ?disabled=${this._loading}
                  @click=${()=>void this._fetch()}
                ></rs-icon-button>
              </div>
            `}
    `}_row(e,t,n,r=!1){let i=e.innovation_ema_k==null?`–`:`${e.innovation_ema_k.toFixed(3)} K`,a=e.r2==null?`–`:`${Math.round(e.r2*100)} %`,o=`settings.model_status_${e.status.replace(/ /g,`_`)}`,s=e.id===t||e.id===`joint`&&r;return x`
      <tr class=${s?`serving`:``}>
        <td>
          ${A(zo[e.id]??`settings.model_level_3`,n)}
          <span class="ladder-status">${A(o,n)}</span>
        </td>
        <td class="ladder-channels">${e.rc} · ${e.channels.join(`, `)}</td>
        <td class="num">${i}</td>
        <td class="num">${a}</td>
        <td class="num">${e.n_updates}</td>
      </tr>
    `}static{this.styles=[J.settingsBaseStyles,l`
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
    `]}};R([D({attribute:!1})],Bo.prototype,`hass`,void 0),R([D({attribute:!1})],Bo.prototype,`rooms`,void 0),R([D({type:Number})],Bo.prototype,`modelComplexity`,void 0),R([O()],Bo.prototype,`_ladders`,void 0),R([O()],Bo.prototype,`_loading`,void 0),R([O()],Bo.prototype,`_error`,void 0),Bo=R([E(`rs-settings-model`)],Bo),T(),k(),z();var Vo=class extends J{constructor(...e){super(...e),this.rooms={},this._resetSelectedRoom=``,this._error=``,this._resetAllModels=async()=>{this._error=``;try{B(this,`saving`),await this.hass.callWS({type:`thermalaccountant/thermal/reset_all`}),B(this,`saved`),this._resetSelectedRoom=``,Qi(this,A(`settings.reset_all_done`,this.hass.language),this.hass.language)}catch(e){let t=this.hass.language;this._error=V(e,A(`error.unknown`,t),t),B(this,`error`)}}}render(){let e=this.hass.language,t=Object.keys(this.rooms).map(e=>({areaId:e,name:this._roomName(e)})).sort((e,t)=>e.name.localeCompare(t.name));return x`
      ${this._error?x`<p class="rs-alert" role="alert">${this._error}</p>`:C}
      <div class="settings-section first">
        <div class="reset-row">
          <div class="reset-text">
            <span class="label">${A(`settings.reset_all_label`,e)}</span>
            <span class="note">${A(`settings.reset_all_hint`,e)}</span>
          </div>
          <rs-confirm-button
            destructive
            icon="mdi:restart-alert"
            .label=${A(`settings.reset_all_btn`,e)}
            .confirmMessage=${A(`settings.reset_all_confirm`,e)}
            @confirmed=${this._resetAllModels}
          ></rs-confirm-button>
        </div>
      </div>

      <div class="settings-section">
        <div class="reset-text" style="margin-bottom: 12px">
          <span class="label">${A(`settings.reset_room_label`,e)}</span>
          <span class="note">${A(`settings.reset_room_hint`,e)}</span>
        </div>
        ${t.length>0?x`
                <div class="reset-room-row">
                  <ha-select
                    .value=${this._resetSelectedRoom}
                    .label=${A(`settings.reset_room_select`,e)}
                    .options=${t.map(e=>({value:e.areaId,label:e.name}))}
                    fixedMenuPosition
                    @selected=${e=>{this._resetSelectedRoom=Gn(e)}}
                    @closed=${e=>e.stopPropagation()}
                  >
                    ${t.map(e=>x`<ha-list-item value=${e.areaId}>${e.name}</ha-list-item>`)}
                  </ha-select>
                  ${this._resetSelectedRoom?x`<rs-icon-button
                          size="sm"
                          icon="mdi:close"
                          .label=${A(`common.clear_selection`,e)}
                          @click=${()=>{this._resetSelectedRoom=``}}
                        ></rs-icon-button>`:C}
                  <rs-confirm-button
                    destructive
                    icon="mdi:restart"
                    .label=${A(`settings.reset_btn`,e)}
                    .confirmMessage=${A(this._confirmKey(this._resetSelectedRoom),e)}
                    .disabled=${!this._resetSelectedRoom}
                    @confirmed=${()=>this._resetSelectedRoom&&this._resetRoomModel(this._resetSelectedRoom)}
                  ></rs-confirm-button>
                </div>
              `:x`<p class="hint">${A(`settings.reset_no_rooms`,e)}</p>`}
      </div>
    `}_historyOnly(e){let t=this.rooms[e];return t?!!t.is_outdoor||!t.temperature_sensor&&!t.devices?.length:!1}_confirmKey(e){return this._historyOnly(e)?this.rooms[e]?.is_outdoor?`settings.reset_room_confirm_history`:`settings.reset_room_confirm_no_model`:`settings.reset_room_confirm`}_roomName(e){return this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e}async _resetRoomModel(e){let t=this.hass.language;this._error=``;try{B(this,`saving`),await this.hass.callWS({type:`thermalaccountant/thermal/reset`,area_id:e}),B(this,`saved`),this._resetSelectedRoom=``;let n=this._historyOnly(e)?`settings.reset_done_history`:`settings.reset_done`;Qi(this,A(n,t,{room:this._roomName(e)}),t)}catch(e){let t=this.hass.language;this._error=V(e,A(`error.unknown`,t),t),B(this,`error`)}}static{this.styles=[J.settingsBaseStyles,En,l`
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
    `]}};R([D({attribute:!1})],Vo.prototype,`hass`,void 0),R([D({attribute:!1})],Vo.prototype,`rooms`,void 0),R([O()],Vo.prototype,`_resetSelectedRoom`,void 0),R([O()],Vo.prototype,`_error`,void 0),Vo=R([E(`rs-settings-reset`)],Vo),T(),k(),z();var Ho=class extends J{constructor(...e){super(...e),this.rooms=[],this._deleting=new Set,this._error=``}static{this.styles=[J.settingsBaseStyles,En,l`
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
    `]}render(){let e=this.hass.language;return x`
      ${this._error?x`<p class="rs-alert" role="alert">${this._error}</p>`:``}
      ${this.rooms.map((t,n)=>x`
          <div class="settings-section ${n===0?`first`:``}">
            <div class="orphan-row">
              <div class="orphan-text">
                <span class="orphan-name">${t.display_name||t.area_id}</span>
                ${t.display_name?x`<span class="orphan-id">${t.area_id}</span>`:``}
              </div>
              <rs-confirm-button
                .label=${A(this._deleting.has(t.area_id)?`settings.orphans_deleting`:`settings.orphans_delete`,e)}
                .accessibleLabel=${`${A(`settings.orphans_delete`,e)}: ${t.display_name||t.area_id}`}
                .confirmMessage=${A(`settings.orphans_delete_confirm`,e).replace(`{name}`,t.display_name||t.area_id)}
                .disabled=${this._deleting.has(t.area_id)}
                destructive
                @confirmed=${()=>this._delete(t.area_id)}
              ></rs-confirm-button>
            </div>
          </div>
        `)}
      <div class="settings-section">
        <p class="note">${A(`settings.orphans_restore_hint`,e)}</p>
      </div>
    `}async _delete(e){if(!this._deleting.has(e)){this._deleting=new Set([...this._deleting,e]),B(this,`saving`),this._error=``;try{await this.hass.callWS({type:`thermalaccountant/rooms/delete`,area_id:e}),this._deleted(e)}catch(t){if(t?.code===`not_found`){this._deleted(e);return}console.debug(`[ThermalAccountant] delete room without area:`,t);let n=this.hass.language;this._error=V(t,A(`detail.delete_error`,n),n),B(this,`error`)}finally{let t=new Set(this._deleting);t.delete(e),this._deleting=t}}}_deleted(e){B(this,`saved`),this.dispatchEvent(new CustomEvent(`orphan-deleted`,{detail:e,bubbles:!0,composed:!0}))}};R([D({attribute:!1})],Ho.prototype,`hass`,void 0),R([D({attribute:!1})],Ho.prototype,`rooms`,void 0),R([O()],Ho.prototype,`_deleting`,void 0),R([O()],Ho.prototype,`_error`,void 0),Ho=R([E(`rs-settings-orphans`)],Ho),T(),k(),z();var Uo=[],X=(e,t)=>({fields:[e],read:n=>({[e]:n??t}),write:t=>t[e]}),Wo=e=>e.moldNotificationTargets.filter(e=>e.entity_id);function Go(e){let t=new Date(e*1e3),n=e=>String(e).padStart(2,`0`);return`${t.getFullYear()}-${n(t.getMonth()+1)}-${n(t.getDate())}T${n(t.getHours())}:${n(t.getMinutes())}`}var Ko=[[`group_by_floor`,X(`groupByFloor`,!1)],[`climate_control_active`,X(`climateControlActive`,!0)],[`learning_disabled_rooms`,X(`learningDisabledRooms`,[])],[`model_complexity`,X(`modelComplexity`,3)],[`outdoor_temp_sensor`,X(`outdoorTempSensor`,``)],[`outdoor_humidity_sensor`,X(`outdoorHumiditySensor`,``)],[`outdoor_cooling_min`,X(`outdoorCoolingMin`,16)],[`outdoor_heating_max`,X(`outdoorHeatingMax`,22)],[`control_mode`,X(`controlMode`,`rhc`)],[`weather_entity`,X(`weatherEntity`,``)],[`weather_split_enabled`,X(`weatherSplitEnabled`,!1)],[`forecast_temp_entity`,X(`forecastTempEntity`,``)],[`forecast_cloud_entity`,X(`forecastCloudEntity`,``)],[`forecast_humidity_entity`,X(`forecastHumidityEntity`,``)],[`forecast_precipitation_entity`,X(`forecastPrecipitationEntity`,``)],[`current_cloud_sensor`,X(`currentCloudSensor`,``)],[`current_wind_sensor`,X(`currentWindSensor`,``)],[`forecast_wind_entity`,X(`forecastWindEntity`,``)],[`outdoor_unavailable_notify`,X(`outdoorUnavailableNotify`,!0)],[`sensor_stale_minutes`,X(`sensorStaleMinutes`,180)],[`temp_readout_window_min`,X(`tempReadoutWindowMin`,5)],[`sensor_frozen_check_enabled`,X(`sensorFrozenCheckEnabled`,!1)],[`sensor_frozen_minutes`,X(`sensorFrozenMinutes`,30)],[`sensor_auto_calibrate_enabled`,X(`sensorAutoCalibrateEnabled`,!0)],[`prediction_enabled`,X(`predictionEnabled`,!0)],[`activity_log_enabled`,X(`activityLogEnabled`,!1)],[`vacation_temp`,{...X(`vacationTemp`,15),fields:[`vacationTemp`,`vacationActive`]}],[`vacation_until`,{fields:[`vacationActive`,`vacationUntil`],read:e=>{let t=typeof e==`number`?e:0,n=t>Date.now()/1e3;return{vacationActive:n,vacationUntil:n&&t<3250368e4?Go(t):``}},write:e=>e.vacationActive?e.vacationUntil?new Date(e.vacationUntil).getTime()/1e3:vt:null}],[`presence_enabled`,X(`presenceEnabled`,!1)],[`presence_persons`,{...X(`presencePersons`,[]),write:e=>e.presencePersons.filter(e=>e)}],[`presence_away_action`,X(`presenceAwayAction`,`eco`)],[`presence_clears_override`,X(`presenceClearsOverride`,!1)],[`schedule_off_action`,X(`scheduleOffAction`,`eco`)],[`valve_protection_enabled`,X(`valveProtectionEnabled`,!1)],[`valve_protection_interval_days`,X(`valveProtectionInterval`,7)],[`compressor_groups`,{fields:[`compressorGroups`],read:e=>{let t=e??[];return{compressorGroups:[...t,...Uo.filter(e=>!t.some(t=>t.id===e.id))]}},write:e=>{let t=e.compressorGroups;return t.filter(e=>To(e,t)===null)}}],[`coil_dry_enabled`,X(`coilDryEnabled`,!1)],[`coil_dry_minutes`,X(`coilDryMinutes`,20)],[`coil_dry_mode`,X(`coilDryMode`,`fan_only`)],[`coil_dry_fan_mode`,X(`coilDryFanMode`,`low`)],[`coil_dry_min_cooling_minutes`,X(`coilDryMinCoolingMinutes`,10)],[`coil_dry_drain_minutes`,X(`coilDryDrainMinutes`,0)],[`mold_detection_enabled`,X(`moldDetectionEnabled`,!1)],[`mold_humidity_threshold`,X(`moldHumidityThreshold`,70)],[`mold_f_rsi`,X(`moldFRsi`,.8)],[`mold_sustained_minutes`,X(`moldSustainedMinutes`,30)],[`mold_notification_cooldown`,X(`moldNotificationCooldown`,60)],[`mold_notifications_enabled`,X(`moldNotificationsEnabled`,!0)],[`mold_notification_targets`,{...X(`moldNotificationTargets`,[]),write:Wo}],[`mold_prevention_enabled`,X(`moldPreventionEnabled`,!1)],[`mold_prevention_intensity`,X(`moldPreventionIntensity`,`medium`)],[`mold_prevention_notify_enabled`,X(`moldPreventionNotify`,!1)],[`mold_prevention_notify_targets`,{fields:[`moldPreventionNotify`,`moldNotificationTargets`],write:e=>e.moldPreventionNotify?Wo(e):[]}],[`tou_enabled`,X(`touEnabled`,!1)],[`tou_tier_source`,X(`touTierSource`,`auto`)],[`tou_lookahead`,X(`touLookahead`,`auto`)],[`tou_rate_entity`,X(`touRateEntity`,``)],[`tou_period_entity`,X(`touPeriodEntity`,``)],[`tou_next_change_entity`,X(`touNextChangeEntity`,``)],[`tou_next_rate_entity`,X(`touNextRateEntity`,``)],[`tou_next_period_entity`,X(`touNextPeriodEntity`,``)],[`tou_next_change_tier`,X(`touNextChangeTier`,``)],[`tou_calendar_entities`,X(`touCalendarEntities`,[])],[`tou_rate_windows`,X(`touRateWindows`,[])],[`tou_flag_entities`,X(`touFlagEntities`,{})],[`tou_peak_threshold`,X(`touPeakThreshold`,null)],[`tou_mid_threshold`,X(`touMidThreshold`,null)],[`tou_ultra_threshold`,X(`touUltraThreshold`,null)],[`tou_period_aliases`,X(`touPeriodAliases`,{})],[`tou_heat_min`,X(`touHeatMin`,17)],[`tou_heat_max`,X(`touHeatMax`,28)],[`tou_cool_min`,X(`touCoolMin`,18)],[`tou_cool_max`,X(`touCoolMax`,30)],[`tou_swing`,X(`touSwing`,3)],[`tou_min_savings_pct`,X(`touMinSavingsPct`,0)],[`tou_price_weighting`,X(`touPriceWeighting`,!0)],[`tou_arrive_solver`,X(`touArriveSolver`,!0)],[`tou_cop_weighting`,X(`touCopWeighting`,!1)],[`fuel_costs`,X(`touFuelCosts`,{})],[`tou_extra_tiers`,X(`touExtraTiers`,[])]],qo=[...new Set(Ko.flatMap(([,e])=>e.fields))],Jo=(e,t)=>JSON.stringify(e)===JSON.stringify(t),Yo=5e3,Z=class extends w{constructor(...e){super(...e),this.rooms={},this.roomsWithoutArea=[],this.touTierInfo=null,this.category=``,this.wide=!0,this._deletedOrphans=new Set,this._groupByFloor=!1,this._climateControlActive=!0,this._learningDisabledRooms=[],this._modelComplexity=3,this._outdoorTempSensor=``,this._touEnabled=!1,this._touTierSource=`auto`,this._touLookahead=`auto`,this._touRateEntity=``,this._touPeriodEntity=``,this._touNextChangeEntity=``,this._touNextRateEntity=``,this._touNextPeriodEntity=``,this._touNextChangeTier=``,this._touCalendarEntities=[],this._touRateWindows=[],this._touFlagEntities={},this._touPeakThreshold=null,this._touMidThreshold=null,this._touUltraThreshold=null,this._touPeriodAliases={},this._touHeatMin=17,this._touHeatMax=28,this._touCoolMin=18,this._touCoolMax=30,this._touSwing=3,this._touMinSavingsPct=0,this._touPriceWeighting=!0,this._touArriveSolver=!0,this._touCopWeighting=!1,this._touFuelCosts={},this._touExtraTiers=[],this._outdoorHumiditySensor=``,this._outdoorCoolingMin=16,this._outdoorHeatingMax=22,this._controlMode=`rhc`,this._weatherEntity=``,this._weatherSplitEnabled=!1,this._forecastTempEntity=``,this._forecastCloudEntity=``,this._forecastHumidityEntity=``,this._forecastPrecipitationEntity=``,this._currentCloudSensor=``,this._currentWindSensor=``,this._forecastWindEntity=``,this._outdoorUnavailableNotify=!0,this._sensorStaleMinutes=180,this._tempReadoutWindowMin=5,this._sensorFrozenCheckEnabled=!1,this._sensorFrozenMinutes=30,this._sensorAutoCalibrateEnabled=!0,this._predictionEnabled=!0,this._activityLogEnabled=!1,this._vacationActive=!1,this._vacationTemp=15,this._vacationUntil=``,this._presenceEnabled=!1,this._presencePersons=[],this._presenceAwayAction=`eco`,this._presenceClearsOverride=!1,this._scheduleOffAction=`eco`,this._valveProtectionEnabled=!1,this._valveProtectionInterval=7,this._moldDetectionEnabled=!1,this._moldHumidityThreshold=70,this._moldFRsi=.8,this._moldSustainedMinutes=30,this._moldNotificationCooldown=60,this._moldNotificationsEnabled=!0,this._moldNotificationTargets=[],this._moldPreventionEnabled=!1,this._moldPreventionIntensity=`medium`,this._moldPreventionNotify=!1,this._compressorGroups=[],this._coilDryEnabled=!1,this._coilDryMinutes=20,this._coilDryMode=`fan_only`,this._coilDryFanMode=`low`,this._coilDryMinCoolingMinutes=10,this._coilDryDrainMinutes=0,this._loaded=!1,this._loadFailed=!1,this._saveError=``,this._refreshing=!1,this._stored=null,this._dirty=new Map,this._revision=0,this._saving=0,this._saveEpoch=0}connectedCallback(){super.connectedCallback(),this._loadSettings(),this._refreshTimer=setInterval(()=>{document.hidden||this._refresh()},Yo)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._refreshTimer),this._refreshTimer=void 0,this._saveDebounce&&(clearTimeout(this._saveDebounce),this._saveDebounce=void 0,this._doSave())}async _loadSettings(){this._loadFailed=!1;try{let e=await this.hass.callWS({type:`thermalaccountant/settings/get`});this._adopt(e.settings,{all:!0})}catch(e){console.debug(`[ThermalAccountant] loadSettings:`,e),this._loadFailed=!0}finally{this._loaded=!0}}async _refresh(){if(this._refreshing||this._saving||!this._loaded||this._loadFailed)return;let e=this._saveEpoch;this._refreshing=!0;try{let t=await this.hass.callWS({type:`thermalaccountant/settings/get`});e===this._saveEpoch&&!this._saving&&this._adopt(t.settings)}catch(e){console.debug(`[ThermalAccountant] refreshSettings:`,e)}finally{this._refreshing=!1}}_adopt(e,{all:t=!1,keep:n=new Set}={}){for(let[r,i]of Ko)!i.read||n.has(r)||i.fields.some(e=>this._dirty.has(e))||!t&&this._stored&&Jo(e[r],this._stored[r])||this._setFields(i.read(e[r]));this._stored=e}_fields(){let e=this;return Object.fromEntries(qo.map(t=>[t,e[`_${t}`]]))}_setFields(e){let t=this;for(let[n,r]of Object.entries(e))t[`_${n}`]=r}willUpdate(e){if((e.has(`roomsWithoutArea`)||e.has(`_deletedOrphans`))&&this.category===`orphans`&&this._visibleOrphans().length===0&&(e.get(`roomsWithoutArea`)?.length||e.has(`_deletedOrphans`))&&this._selectCategory(``),e.has(`roomsWithoutArea`)&&this._deletedOrphans.size){let e=new Set(this.roomsWithoutArea.map(e=>e.area_id));this._deletedOrphans=new Set([...this._deletedOrphans].filter(t=>e.has(t)))}}updated(e){if(!e.has(`category`)||this.wide)return;let t=e.get(`category`);if(this.category&&co(this.category,this._hasOrphans(),!1))window.scrollTo({top:0}),this.renderRoot.querySelector(`#page-title`)?.focus({preventScroll:!0});else if(t){let e=this.renderRoot.querySelector(`rs-list-row[data-id="${t}"]`);e?.scrollIntoView({block:`center`}),e?.focus()}}render(){let e=this.hass.language;if(!this._loaded)return x`<div class="loading">${A(`panel.loading`,e)}</div>`;if(this._loadFailed)return x`<ha-card class="load-error">
        <div role="alert">${A(`settings.load_error`,e)}</div>
        <ha-button @click=${()=>this._loadSettings()}>${A(`common.retry`,e)}</ha-button>
      </ha-card>`;let t=co(this.category,this._hasOrphans(),this.wide);return!this.wide&&t?this._renderPage(t):x`<div class="layout ${this.wide?`wide`:``}">
      ${this._renderNav(t)} ${this.wide&&t?this._renderPage(t):C}
    </div>`}_renderNav(e){let t=this.hass.language,n=this._hasOrphans();return x`<nav aria-label=${A(`panel.tab.settings`,t)}>
      ${io.map(r=>{let i=r.categories.filter(e=>e.id!==`orphans`||n);return i.length?x`<section class="group">
          <h2 class="group-label">${A(r.label,t)}</h2>
          <ha-card class="nav-card">
            ${i.map(n=>{let r=this._summary(n.id),i=n.id===`orphans`;return x`<rs-list-row
                data-id=${n.id}
                href=${`/thermalaccountant/settings/${n.id}`}
                single-line
                .icon=${n.icon}
                .iconColor=${i?`var(--rs-warn)`:``}
                .variant=${i?`warn`:`default`}
                .heading=${A(n.title,t)}
                .secondary=${r.text}
                .status=${r.on===void 0?``:r.on?`on`:`off`}
                .selected=${this.wide&&e===n.id}
                .chevron=${!this.wide}
                @click=${e=>this._onNavClick(e,n.id)}
              ></rs-list-row>`})}
          </ha-card>
        </section>`:C})}
    </nav>`}_renderPage(e){let t=this.hass.language,n=so(e);return x`<ha-card class="page ${this.wide?``:`subpage`}">
      <section aria-labelledby="page-title">
        <header class="page-head">
          <span class="page-icon ${e===`orphans`?`attention`:``}" aria-hidden="true">
            <ha-icon .icon=${n.icon}></ha-icon>
          </span>
          <div class="page-text">
            <div class="page-title-row">
              <h2 id="page-title" tabindex="-1">${A(n.title,t)}</h2>
              ${e===`notifications`?x`<rs-badge
                      .label=${A(`badge.beta`,t)}
                      .hint=${A(`badge.beta_hint`,t)}
                    ></rs-badge>`:C}
            </div>
            <p>${A(n.intro,t)}</p>
          </div>
        </header>
        <div class="page-body">
          ${this._saveError?x`<p class="rs-alert" role="alert">
                  ${A(`settings.save_error`,t,{error:this._saveError})}
                </p>`:C}
          ${this._renderPanel(e)}
        </div>
      </section>
    </ha-card>`}_renderPanel(e){switch(e){case`orphans`:return x`<rs-settings-orphans
          .hass=${this.hass}
          .rooms=${this._visibleOrphans()}
          @orphan-deleted=${e=>{this._deletedOrphans=new Set([...this._deletedOrphans,e.detail])}}
        ></rs-settings-orphans>`;case`general`:return x`<rs-settings-general
          .hass=${this.hass}
          .groupByFloor=${this._groupByFloor}
          .climateControlActive=${this._climateControlActive}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-general>`;case`sensors`:return x`<rs-settings-sensors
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
        ></rs-settings-sensors>`;case`price`:return x`<rs-settings-tou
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
        ></rs-settings-tou>`;case`control`:return x`<rs-settings-control
          .hass=${this.hass}
          .controlMode=${this._controlMode}
          .outdoorCoolingMin=${this._outdoorCoolingMin}
          .outdoorHeatingMax=${this._outdoorHeatingMax}
          .predictionEnabled=${this._predictionEnabled}
          .activityLogEnabled=${this._activityLogEnabled}
          .scheduleOffAction=${this._scheduleOffAction}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-control>`;case`presence`:return x`<rs-settings-presence
          .hass=${this.hass}
          .presenceEnabled=${this._presenceEnabled}
          .presencePersons=${this._presencePersons}
          .presenceAwayAction=${this._presenceAwayAction}
          .presenceClearsOverride=${this._presenceClearsOverride}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-presence>`;case`vacation`:return x`<rs-settings-vacation
          .hass=${this.hass}
          .vacationActive=${this._vacationActive}
          .vacationTemp=${this._vacationTemp}
          .vacationUntil=${this._vacationUntil}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-vacation>`;case`valve`:return x`<rs-settings-valve
          .hass=${this.hass}
          .valveProtectionEnabled=${this._valveProtectionEnabled}
          .valveProtectionInterval=${this._valveProtectionInterval}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-valve>`;case`compressor`:return x`<rs-settings-compressor
          .hass=${this.hass}
          .compressorGroups=${this._compressorGroups}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-compressor>`;case`heat_sources`:return x`<rs-settings-heat-sources .hass=${this.hass}></rs-settings-heat-sources>`;case`coil_dry`:return x`<rs-settings-coil-dry
          .hass=${this.hass}
          .coilDryEnabled=${this._coilDryEnabled}
          .coilDryMinutes=${this._coilDryMinutes}
          .coilDryMode=${this._coilDryMode}
          .coilDryFanMode=${this._coilDryFanMode}
          .coilDryMinCoolingMinutes=${this._coilDryMinCoolingMinutes}
          .coilDryDrainMinutes=${this._coilDryDrainMinutes}
          .availableFanModes=${this._availableAcFanModes()}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-coil-dry>`;case`mold`:return x`<rs-settings-mold
          .hass=${this.hass}
          .moldDetectionEnabled=${this._moldDetectionEnabled}
          .moldHumidityThreshold=${this._moldHumidityThreshold}
          .moldFRsi=${this._moldFRsi}
          .moldSustainedMinutes=${this._moldSustainedMinutes}
          .moldPreventionEnabled=${this._moldPreventionEnabled}
          .moldPreventionIntensity=${this._moldPreventionIntensity}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-mold>`;case`notifications`:return x`<rs-settings-notifications
          .hass=${this.hass}
          .notificationsEnabled=${this._moldNotificationsEnabled}
          .notificationTargets=${this._moldNotificationTargets}
          .notificationCooldown=${this._moldNotificationCooldown}
          .moldDetectionEnabled=${this._moldDetectionEnabled}
          .moldPreventionEnabled=${this._moldPreventionEnabled}
          .moldPreventionNotify=${this._moldPreventionNotify}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-notifications>`;case`learning`:return x`<rs-settings-learning
          .hass=${this.hass}
          .rooms=${this.rooms}
          .learningDisabledRooms=${this._learningDisabledRooms}
          .controlMode=${this._controlMode}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-learning>`;case`model`:return x`<rs-settings-model
          .hass=${this.hass}
          .rooms=${this.rooms}
          .modelComplexity=${this._modelComplexity}
          @setting-changed=${this._onSettingChanged}
        ></rs-settings-model>`;case`reset`:return x`<rs-settings-reset
          .hass=${this.hass}
          .rooms=${this.rooms}
        ></rs-settings-reset>`}}_summary(e){let t=this.hass.language,n=A(`settings.summary.off`,t),r=e=>M(e);switch(e){case`orphans`:{let e=this._visibleOrphans().map(e=>e.display_name||e.area_id);return{text:A(e.length===1?`settings.summary.orphans_one`:`settings.summary.orphans`,t,{count:r(e.length),names:new Intl.ListFormat(j).format(e)})}}case`general`:{if(!this._climateControlActive)return{text:A(`settings.summary.general_off`,t),on:!1};let e=Object.values(this.rooms).filter(e=>(e.devices?.length??0)>0&&!e.is_outdoor&&e.climate_control_enabled!==!1).length;return{text:A(e===1?`settings.summary.general_on_one`:`settings.summary.general_on`,t,{count:r(e)}),on:!0}}case`vacation`:{if(!this._vacationActive)return{text:n,on:!1};let e=`${on(this._vacationTemp,this.hass,0,1)}\u00a0${P(this.hass)}`,r=this._vacationUntil?new Date(this._vacationUntil):null;return{text:r&&!isNaN(r.getTime())?A(`settings.summary.vacation_until`,t,{temp:e,date:new Intl.DateTimeFormat(j,{weekday:`short`,day:`numeric`,month:`short`,hour:`numeric`,minute:`2-digit`}).format(r)}):A(`settings.summary.vacation_open`,t,{temp:e}),on:!0}}case`presence`:{if(!this._presenceEnabled)return{text:n,on:!1};let e=this._presencePersons.filter(e=>e).length,i=A(this._presenceAwayAction===`off`?`settings.summary.away_off`:`settings.summary.away_eco`,t);return{text:A(e===0?`settings.summary.presence_none`:e===1?`settings.summary.presence_one`:`settings.summary.presence`,t,{count:r(e),action:i}),on:!0}}case`control`:return{text:this._controlMode===`bangbang`?A(`settings.summary.control_simple`,t):A(`settings.summary.control_rhc`,t)};case`sensors`:{let e=[];if(this._outdoorTempSensor){let n=this._sensorValue(this._outdoorTempSensor);e.push(n===null?A(`settings.summary.outdoor_waiting`,t):A(`settings.summary.outdoor`,t,{value:`${M(n,1)}\u00a0${P(this.hass)}`}))}if(this._outdoorHumiditySensor){let t=this._sensorValue(this._outdoorHumiditySensor);t!==null&&e.push(N(t))}if(this._weatherEntity){let n=this.hass.states[this._weatherEntity]?.attributes?.friendly_name??this._weatherEntity;e.push(A(`settings.summary.weather`,t,{name:String(n)}))}return{text:e.length?e.join(` · `):A(`settings.summary.not_set_up`,t)}}case`price`:{if(!this._touEnabled)return{text:n,on:!1};let e=this.touTierInfo?.current;return{text:e?`${A(`tou.tier.${e.tier}`,t)} · ${M(e.rate,0,4)}${this.touTierInfo?.unit?` ${this.touTierInfo.unit}`:``}`:A(`settings.summary.tou_enabled`,t),on:!0}}case`model`:return{text:A(`settings.model_level_${this._modelComplexity}`,t)};case`learning`:{let e=Sn(this.rooms),n=this._learningDisabledRooms.filter(t=>e.includes(t)).length,i;return i=e.length?n?n===e.length?A(`settings.summary.learning_paused_all`,t):A(`settings.summary.learning_some`,t,{paused:r(n),count:r(e.length)}):A(e.length===1?`settings.summary.learning_all_one`:`settings.summary.learning_all`,t,{count:r(e.length)}):A(`settings.summary.learning_no_rooms`,t),{text:i}}case`mold`:{let e=[];if(this._moldDetectionEnabled&&e.push(A(`settings.summary.mold_detect`,t,{value:N(this._moldHumidityThreshold)})),this._moldPreventionEnabled){let n={light:1,medium:2,strong:3}[this._moldPreventionIntensity]??2;e.push(A(`settings.summary.mold_prevent`,t,{delta:`${M(I(n,this.hass),0,1)}\u00a0${P(this.hass)}`}))}return e.length?{text:e.join(` · `),on:!0}:{text:n,on:!1}}case`valve`:return this._valveProtectionEnabled?{text:A(`settings.summary.valve_on`,t,{days:r(this._valveProtectionInterval)}),on:!0}:{text:n,on:!1};case`compressor`:{let e=this._compressorGroups.length;if(!e)return{text:A(`settings.summary.compressor_none`,t)};let n=this._compressorGroups.reduce((e,t)=>e+t.members.length,0);return{text:[A(e===1?`settings.summary.groups_one`:`settings.summary.groups`,t,{count:r(e)}),A(n===1?`settings.summary.devices_one`:`settings.summary.devices`,t,{count:r(n)})].join(` · `)}}case`coil_dry`:return this._coilDryEnabled?{text:A(`settings.summary.coil_dry_on`,t,{time:Ot(this._coilDryMinutes,t)}),on:!0}:{text:n,on:!1};case`notifications`:{if(!this._moldNotificationsEnabled)return{text:n,on:!1};if(!this._moldDetectionEnabled&&!(this._moldPreventionEnabled&&this._moldPreventionNotify))return{text:A(`settings.summary.notify_no_source`,t),on:!1};let e=this._moldNotificationTargets.filter(e=>e.entity_id).length;return{text:A(e===0?`settings.summary.notify_none`:e===1?`settings.summary.notify_one`:`settings.summary.notify`,t,{count:r(e)}),on:!0}}case`reset`:return{text:A(`settings.summary.reset`,t)};case`heat_sources`:return{text:A(`heat_sources.title`,t)}}}_sensorValue(e){let t=this.hass.states[e];if(!t||t.state===`unavailable`||t.state===`unknown`)return null;let n=parseFloat(t.state);return isNaN(n)?null:n}_visibleOrphans(){return this.roomsWithoutArea.filter(e=>!this._deletedOrphans.has(e.area_id))}_hasOrphans(){return this._visibleOrphans().length>0}_onNavClick(e,t){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),this._selectCategory(t))}_selectCategory(e){this.dispatchEvent(new CustomEvent(`settings-category-changed`,{detail:{category:e},bubbles:!0,composed:!0}))}_onSettingChanged(e){let{key:t,value:n}=e.detail;this._setFields({[t]:n}),this._dirty.set(t,++this._revision),this._autoSave()}_availableAcFanModes(){let e=new Map;for(let t of Object.values(this.rooms??{}))for(let n of t.devices??[]){if(n.type!==`ac`)continue;let t=this.hass?.states?.[n.entity_id];for(let n of t?.attributes?.fan_modes??[])e.has(n)||e.set(n,Fi(this.hass,n,t))}return[...e].map(([e,t])=>({value:e,label:t}))}_autoSave(){this._saveDebounce&&clearTimeout(this._saveDebounce),this._saveDebounce=setTimeout(()=>{this._saveDebounce=void 0,this._doSave()},500)}async _doSave(){let e=new Map(this._dirty);if(!e.size)return;let t=this._fields(),n=t.compressorGroups;Uo=n.filter(e=>To(e,n)!==null);let r={};for(let[n,i]of Ko)i.fields.some(t=>e.has(t))&&(r[n]=i.write(t));B(this,`saving`),this._saving++,this._saveEpoch++;try{let t=await this.hass.callWS({type:`thermalaccountant/settings/save`,...r});this._settle(e),this._adopt(t.settings,{keep:new Set(Object.keys(r))}),this._saveError=``,B(this,`saved`)}catch(t){let n=this.hass.language;if(this._saveError=V(t,A(`error.unknown`,n),n),this._settle(e),this._stored){let t=this._stored;for(let[n,r]of Ko)r.read&&r.fields.some(t=>e.has(t))&&(r.fields.some(e=>this._dirty.has(e))||this._setFields(r.read(t[n])))}B(this,`error`)}finally{this._saving--,this._saveEpoch++}}_settle(e){for(let[t,n]of e)this._dirty.get(t)===n&&this._dirty.delete(t)}static{this.styles=[L,En,l`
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
    `]}};R([D({attribute:!1})],Z.prototype,`hass`,void 0),R([D({attribute:!1})],Z.prototype,`rooms`,void 0),R([D({attribute:!1})],Z.prototype,`roomsWithoutArea`,void 0),R([D({attribute:!1})],Z.prototype,`touTierInfo`,void 0),R([D({type:String})],Z.prototype,`category`,void 0),R([D({type:Boolean})],Z.prototype,`wide`,void 0),R([O()],Z.prototype,`_deletedOrphans`,void 0),R([O()],Z.prototype,`_groupByFloor`,void 0),R([O()],Z.prototype,`_climateControlActive`,void 0),R([O()],Z.prototype,`_learningDisabledRooms`,void 0),R([O()],Z.prototype,`_modelComplexity`,void 0),R([O()],Z.prototype,`_outdoorTempSensor`,void 0),R([O()],Z.prototype,`_touEnabled`,void 0),R([O()],Z.prototype,`_touTierSource`,void 0),R([O()],Z.prototype,`_touLookahead`,void 0),R([O()],Z.prototype,`_touRateEntity`,void 0),R([O()],Z.prototype,`_touPeriodEntity`,void 0),R([O()],Z.prototype,`_touNextChangeEntity`,void 0),R([O()],Z.prototype,`_touNextRateEntity`,void 0),R([O()],Z.prototype,`_touNextPeriodEntity`,void 0),R([O()],Z.prototype,`_touNextChangeTier`,void 0),R([O()],Z.prototype,`_touCalendarEntities`,void 0),R([O()],Z.prototype,`_touRateWindows`,void 0),R([O()],Z.prototype,`_touFlagEntities`,void 0),R([O()],Z.prototype,`_touPeakThreshold`,void 0),R([O()],Z.prototype,`_touMidThreshold`,void 0),R([O()],Z.prototype,`_touUltraThreshold`,void 0),R([O()],Z.prototype,`_touPeriodAliases`,void 0),R([O()],Z.prototype,`_touHeatMin`,void 0),R([O()],Z.prototype,`_touHeatMax`,void 0),R([O()],Z.prototype,`_touCoolMin`,void 0),R([O()],Z.prototype,`_touCoolMax`,void 0),R([O()],Z.prototype,`_touSwing`,void 0),R([O()],Z.prototype,`_touMinSavingsPct`,void 0),R([O()],Z.prototype,`_touPriceWeighting`,void 0),R([O()],Z.prototype,`_touArriveSolver`,void 0),R([O()],Z.prototype,`_touCopWeighting`,void 0),R([O()],Z.prototype,`_touFuelCosts`,void 0),R([O()],Z.prototype,`_touExtraTiers`,void 0),R([O()],Z.prototype,`_outdoorHumiditySensor`,void 0),R([O()],Z.prototype,`_outdoorCoolingMin`,void 0),R([O()],Z.prototype,`_outdoorHeatingMax`,void 0),R([O()],Z.prototype,`_controlMode`,void 0),R([O()],Z.prototype,`_weatherEntity`,void 0),R([O()],Z.prototype,`_weatherSplitEnabled`,void 0),R([O()],Z.prototype,`_forecastTempEntity`,void 0),R([O()],Z.prototype,`_forecastCloudEntity`,void 0),R([O()],Z.prototype,`_forecastHumidityEntity`,void 0),R([O()],Z.prototype,`_forecastPrecipitationEntity`,void 0),R([O()],Z.prototype,`_currentCloudSensor`,void 0),R([O()],Z.prototype,`_currentWindSensor`,void 0),R([O()],Z.prototype,`_forecastWindEntity`,void 0),R([O()],Z.prototype,`_outdoorUnavailableNotify`,void 0),R([O()],Z.prototype,`_sensorStaleMinutes`,void 0),R([O()],Z.prototype,`_tempReadoutWindowMin`,void 0),R([O()],Z.prototype,`_sensorFrozenCheckEnabled`,void 0),R([O()],Z.prototype,`_sensorFrozenMinutes`,void 0),R([O()],Z.prototype,`_sensorAutoCalibrateEnabled`,void 0),R([O()],Z.prototype,`_predictionEnabled`,void 0),R([O()],Z.prototype,`_activityLogEnabled`,void 0),R([O()],Z.prototype,`_vacationActive`,void 0),R([O()],Z.prototype,`_vacationTemp`,void 0),R([O()],Z.prototype,`_vacationUntil`,void 0),R([O()],Z.prototype,`_presenceEnabled`,void 0),R([O()],Z.prototype,`_presencePersons`,void 0),R([O()],Z.prototype,`_presenceAwayAction`,void 0),R([O()],Z.prototype,`_presenceClearsOverride`,void 0),R([O()],Z.prototype,`_scheduleOffAction`,void 0),R([O()],Z.prototype,`_valveProtectionEnabled`,void 0),R([O()],Z.prototype,`_valveProtectionInterval`,void 0),R([O()],Z.prototype,`_moldDetectionEnabled`,void 0),R([O()],Z.prototype,`_moldHumidityThreshold`,void 0),R([O()],Z.prototype,`_moldFRsi`,void 0),R([O()],Z.prototype,`_moldSustainedMinutes`,void 0),R([O()],Z.prototype,`_moldNotificationCooldown`,void 0),R([O()],Z.prototype,`_moldNotificationsEnabled`,void 0),R([O()],Z.prototype,`_moldNotificationTargets`,void 0),R([O()],Z.prototype,`_moldPreventionEnabled`,void 0),R([O()],Z.prototype,`_moldPreventionIntensity`,void 0),R([O()],Z.prototype,`_moldPreventionNotify`,void 0),R([O()],Z.prototype,`_compressorGroups`,void 0),R([O()],Z.prototype,`_coilDryEnabled`,void 0),R([O()],Z.prototype,`_coilDryMinutes`,void 0),R([O()],Z.prototype,`_coilDryMode`,void 0),R([O()],Z.prototype,`_coilDryFanMode`,void 0),R([O()],Z.prototype,`_coilDryMinCoolingMinutes`,void 0),R([O()],Z.prototype,`_coilDryDrainMinutes`,void 0),R([O()],Z.prototype,`_loaded`,void 0),R([O()],Z.prototype,`_loadFailed`,void 0),R([O()],Z.prototype,`_saveError`,void 0),Z=R([E(`rs-settings`)],Z);var Xo=864e5;function Zo(e){let t=e?.config?.time_zone;if(t)try{return new Intl.DateTimeFormat(`en-US`,{timeZone:t}),t}catch{return}}function Qo(e,t){let n={};for(let r of new Intl.DateTimeFormat(`en-US`,{timeZone:t,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`}).formatToParts(e))r.type!==`literal`&&(n[r.type]=Number(r.value));return n}function $o(e,t){let n=Qo(e,t);return Date.UTC(n.year,n.month-1,n.day,n.hour%24,n.minute,n.second)-Math.floor(e/1e3)*1e3}function es(e,t){let n=Qo(e,t),r=e=>String(e).padStart(2,`0`);return`${n.year}-${r(n.month)}-${r(n.day)}`}function ts(e,t){let[n,r,i]=e.split(`-`).map(Number),a=Date.UTC(n,r-1,i);return a-$o(a-$o(a,t),t)}function ns(e,t,n=Date.now()){return{start:ts(es(ts(es(n,t),t)+Xo/2-(e-1)*Xo,t),t),end:n}}function rs(e,t,n){return es(e,n)===es(t,n)}function is(e,t){return new Intl.DateTimeFormat(j,{day:`numeric`,month:`short`,timeZone:t}).format(e)}function as(e,t){return new Intl.DateTimeFormat(j,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`,timeZone:t}).format(e)}function os(e,t){return new Intl.DateTimeFormat(j,{day:`numeric`,month:`short`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`,timeZone:t}).format(e)}function ss(e,t={day:`numeric`,month:`short`}){let[n,r,i]=e.split(`-`).map(Number);return new Intl.DateTimeFormat(j,{...t,timeZone:`UTC`}).format(Date.UTC(n,r-1,i,12))}var cs={"24h":1,"2d":2,"7d":7,"30d":30},ls=[`room_temp`,`outdoor_temp`,`target_temp`,`mode`,`predicted_temp`,`window_open`,`heating_power`,`solar_irradiance`,`blind_position`,`cover_reason`,`device_setpoint`,`humidity`,`heat_target`,`cool_target`,`target_reason`,`mold_boost`,`price`,`price_level`,`price_shift`];function us(e){if(e==null)return``;let t=String(e);return/[",\n]/.test(t)?`"${t.replace(/"/g,`""`)}"`:t}function ds(e){let t=[...e.history,...e.detail];return t.length===0?null:[[`timestamp`,`datetime`,...ls].join(`,`),...t.map(e=>[e.ts,new Date(e.ts*1e3).toISOString(),...ls.map(t=>e[t])].map(us).join(`,`))].join(`
`)}function fs(e,t,n){let r=new Blob([e],{type:`${n};charset=utf-8`}),i=URL.createObjectURL(r),a=document.createElement(`a`);a.href=i,a.download=t,a.click(),URL.revokeObjectURL(i)}function ps(e,t,n,r,i,a,o){let s=e?.areas?.[n],c=(t[n]?.display_name||s?.name||n).replace(/\s+/g,`_`).toLowerCase();return a?`thermalaccountant_${a}_${c}.${o}`:`thermalaccountant_${c}_${new Date(r).toISOString().slice(0,10)}_${new Date(i).toISOString().slice(0,10)}.${o}`}function ms(e){return navigator.clipboard?.writeText?(navigator.clipboard.writeText(e).catch(()=>{hs(e)}),!0):hs(e)}function hs(e){let t=document.createElement(`textarea`);t.value=e,t.style.position=`fixed`,t.style.opacity=`0`,document.body.appendChild(t),t.select();let n=!1;try{n=document.execCommand(`copy`)}catch(e){console.debug(`[ThermalAccountant] clipboard fallback:`,e)}return document.body.removeChild(t),n}T(),k(),z();var gs=class extends w{constructor(...e){super(...e),this.chips=[],this.label=``,this.scrollable=!1}static{this.styles=[L,l`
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
    `]}render(){let e=this.chips.find(e=>e.active)?.id??this.chips[0]?.id;return x`
      <div class="chips" role="radiogroup" aria-label=${this.label} @keydown=${this._onKey}>
        ${this.chips.map(t=>x`
            <button
              type="button"
              role="radio"
              class="chip"
              data-id=${t.id}
              aria-checked=${t.active?`true`:`false`}
              tabindex=${t.id===e?`0`:`-1`}
              @click=${()=>this._onChipClick(t.id)}
            >
              ${t.icon?x`<ha-icon .icon=${t.icon} aria-hidden="true"></ha-icon>`:C}
              <span class="name">${t.label}</span>
              ${t.meta?x`<span class="meta">${t.meta}</span>`:C}
            </button>
          `)}
      </div>
    `}updated(e){this.scrollable&&e.has(`chips`)&&this._revealActive()}_revealActive(){let e=this.renderRoot.querySelector(`.chips`),t=this.renderRoot.querySelector(`.chip[aria-checked="true"]`);if(!e||!t)return;let n=t.getBoundingClientRect().left-e.getBoundingClientRect().left+e.scrollLeft,r=n+t.offsetWidth;n<e.scrollLeft?e.scrollLeft=n-8:r>e.scrollLeft+e.clientWidth&&(e.scrollLeft=r-e.clientWidth+8)}_onKey(e){if(![`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Home`,`End`].includes(e.key))return;let t=[...this.renderRoot.querySelectorAll(`.chip`)];if(!t.length)return;e.preventDefault();let n=t.indexOf(e.composedPath()[0]),r=getComputedStyle(this).direction===`rtl`,i;i=e.key===`Home`?0:e.key===`End`?t.length-1:(n+(e.key===`ArrowDown`||e.key!==`ArrowUp`&&e.key===`ArrowRight`!==r?1:-1)+t.length)%t.length,t.forEach((e,t)=>e.tabIndex=t===i?0:-1),t[i].focus()}_onChipClick(e){this.dispatchEvent(new CustomEvent(`chip-clicked`,{detail:e,bubbles:!0,composed:!0}))}};R([D({type:Array})],gs.prototype,`chips`,void 0),R([D({type:String})],gs.prototype,`label`,void 0),R([D({type:Boolean,reflect:!0})],gs.prototype,`scrollable`,void 0),gs=R([E(`rs-chip-group`)],gs),T(),k(),z();var _s=class extends w{constructor(...e){super(...e),this.items=[],this.label=``,this.icon=`mdi:dots-vertical`,this.size=`sm`,this.text=``,this.disabled=!1,this._open=!1,this._onDocPointer=e=>{e.composedPath().includes(this)||this.close()},this._onViewportChange=e=>{e.type===`scroll`&&e.composedPath().includes(this)||this.close()}}static{this.styles=[L,Dn,l`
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
    `]}disconnectedCallback(){super.disconnectedCallback(),this._removeDocListeners(),this._open=!1}render(){return x`
      ${this.text?x`<button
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
            </button>`:x`<rs-icon-button
              .icon=${this.icon}
              .label=${this.label}
              .size=${this.size}
              .disabled=${this.disabled}
              haspopup="menu"
              .expanded=${this._open}
              @click=${this._toggle}
              @keydown=${this._onTriggerKey}
            ></rs-icon-button>`}
      ${this._open?x`<div
              class="floating"
              role="menu"
              aria-label=${this.label}
              @keydown=${this._onMenuKey}
              @click=${e=>e.stopPropagation()}
            >
              ${this.items.map(e=>x`<button
                    type="button"
                    role="menuitem"
                    tabindex="-1"
                    ?disabled=${e.disabled}
                    @click=${()=>this._select(e)}
                  >
                    ${e.icon?x`<ha-icon .icon=${e.icon}></ha-icon>`:C}
                    <span>${e.label}</span>
                  </button>`)}
            </div>`:C}
    `}updated(e){if(e.has(`disabled`)&&this.disabled&&this.close(),e.has(`_open`)&&this._open){let e=this.renderRoot.querySelector(`[role=menu]`);if(!e)return;Mn(e),Pn(this,e,`end`),this._items()[0]?.focus()}}_items(){return[...this.renderRoot.querySelectorAll(`[role=menuitem]:not(:disabled)`)]}_toggle(e){e.stopPropagation(),this.disabled||(this._open?this.close():this._openMenu())}_openMenu(){this._open=!0,document.addEventListener(`pointerdown`,this._onDocPointer,!0),document.addEventListener(`scroll`,this._onViewportChange,!0),window.addEventListener(`resize`,this._onViewportChange,!0)}close(e=!1){this._open&&(Nn(this.renderRoot.querySelector(`[role=menu]`)),this._open=!1,this._removeDocListeners(),e&&(this.renderRoot.querySelector(`rs-icon-button`)?.focusQuietly(),this.renderRoot.querySelector(`.text-trigger`)?.focus()))}_select(e){e.disabled||(this.close(!0),this.dispatchEvent(new CustomEvent(`menu-select`,{detail:{value:e.value},bubbles:!0,composed:!0})))}_onTriggerKey(e){e.key===`ArrowDown`&&!this._open&&!this.disabled&&(e.preventDefault(),this._openMenu())}_onMenuKey(e){let t=this._items(),n=t.indexOf(e.composedPath()[0]);e.key===`ArrowDown`||e.key===`ArrowUp`?(e.preventDefault(),t[(n+(e.key===`ArrowDown`?1:-1)+t.length)%t.length]?.focus()):e.key===`Home`||e.key===`End`?(e.preventDefault(),(e.key===`Home`?t[0]:t[t.length-1])?.focus()):e.key===`Escape`?(e.preventDefault(),e.stopPropagation(),this.close(!0)):e.key===`Tab`&&this.close()}_removeDocListeners(){document.removeEventListener(`pointerdown`,this._onDocPointer,!0),document.removeEventListener(`scroll`,this._onViewportChange,!0),window.removeEventListener(`resize`,this._onViewportChange,!0)}};R([D({attribute:!1})],_s.prototype,`items`,void 0),R([D({type:String})],_s.prototype,`label`,void 0),R([D({type:String})],_s.prototype,`icon`,void 0),R([D({type:String})],_s.prototype,`size`,void 0),R([D({type:String})],_s.prototype,`text`,void 0),R([D({type:Boolean,reflect:!0})],_s.prototype,`disabled`,void 0),R([O()],_s.prototype,`_open`,void 0),_s=R([E(`rs-menu`)],_s),T(),k(),z();var vs=[{key:`24h`,labelKey:`analytics.range_1d`},{key:`2d`,labelKey:`analytics.range_2d`},{key:`7d`,labelKey:`analytics.range_7d`},{key:`30d`,labelKey:`analytics.range_30d`}],ys=class extends w{constructor(...e){super(...e),this.rooms={},this.selectedRoom=``,this.rangeStart=0,this.rangeEnd=0,this.activeQuick=`24h`,this.data=null,this.language=`en`,this._diagLoading=!1}render(){let e=this.language;return x`
      <rs-chip-group
        scrollable
        .label=${A(`analytics.room`,e)}
        .chips=${this._roomChips()}
        @chip-clicked=${this._onRoomChip}
      ></rs-chip-group>
      ${this.selectedRoom?this._renderControls(e):C}
    `}_roomChips(){return Object.entries(this.rooms).map(([e,t])=>{let n=this.hass?.areas?.[e],r=t.live?.current_temp;return{id:e,label:t.display_name||n?.name||e,icon:n?.icon||`mdi:texture-box`,meta:r==null?void 0:`${on(r,this.hass)}°`,active:e===this.selectedRoom}})}_renderControls(e){let t=!!this.data&&(this.data.history.length>0||this.data.detail.length>0),n=this.activeQuick===null,r=Zo(this.hass),i=rs(this.rangeStart,this.rangeEnd,r),a=i?as(this.rangeEnd,r):os(this.rangeEnd,r),o=ts(es(this.rangeStart,r),r)===this.rangeStart,s=!i&&o?is(this.rangeStart,r):os(this.rangeStart,r),c=vs.map(t=>({value:t.key,label:A(t.labelKey,e)})),l=t=>[{value:`${t}-download`,label:A(`analytics.export_download`,e),icon:`mdi:download`},{value:`${t}-copy`,label:A(`analytics.export_clipboard`,e),icon:`mdi:content-copy`}];return x`
      <div class="controls">
        <rs-segmented
          class="quick"
          reselect
          .label=${A(`analytics.range`,e)}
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
            .text=${A(`analytics.export`,e)}
            .label=${A(`analytics.export`,e)}
            .items=${l(`csv`)}
            .disabled=${!t}
            @menu-select=${this._onMenu}
          ></rs-menu>
          <rs-menu
            .icon=${this._diagLoading?`mdi:loading`:`mdi:stethoscope`}
            .text=${A(`analytics.copy_diagnostics`,e)}
            .label=${A(`analytics.copy_diagnostics`,e)}
            .items=${l(`diag`)}
            .disabled=${this._diagLoading}
            @menu-select=${this._onMenu}
          ></rs-menu>
        </div>
      </div>
    `}_onRoomChip(e){e.stopPropagation();let t=e.detail;t&&t!==this.selectedRoom&&this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0}))}_onQuick(e){e.stopPropagation();let t=cs[e.detail.value];if(!t)return;let{start:n,end:r}=ns(t,Zo(this.hass));this._fireRange(e.detail.value,n,r)}_onDateRangeChanged(e){e.stopPropagation();let{startDate:t,endDate:n}=e.detail.value;t&&n&&this._fireRange(null,t.getTime(),n.getTime())}_fireRange(e,t,n){this.dispatchEvent(new CustomEvent(`range-changed`,{detail:{activeQuick:e,rangeStart:t,rangeEnd:n,chartAnchor:n},bubbles:!0,composed:!0}))}_onMenu(e){switch(e.stopPropagation(),e.detail.value){case`csv-download`:this._exportCsv();break;case`csv-copy`:this._copyCsv();break;case`diag-download`:this._diagnostics(e=>fs(e,`thermalaccountant_diagnostics.json`,`application/json`));break;case`diag-copy`:this._diagnostics(e=>ms(e))}}_exportCsv(){let e=this.data?ds(this.data):null;e&&fs(e,ps(this.hass,this.rooms,this.selectedRoom,this.rangeStart,this.rangeEnd,``,`csv`),`text/csv`)}_copyCsv(){let e=this.data?ds(this.data):null;e&&ms(e)}async _diagnostics(e){if(!this._diagLoading){this._diagLoading=!0;try{let t=await this.hass.callWS({type:`thermalaccountant/diagnostics/get`});e(JSON.stringify(t,null,2))}catch(e){console.warn(`[ThermalAccountant] diagnostics export failed:`,e)}finally{this._diagLoading=!1}}}static{this.styles=[L,l`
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
    `]}};R([D({attribute:!1})],ys.prototype,`hass`,void 0),R([D({attribute:!1})],ys.prototype,`rooms`,void 0),R([D({type:String})],ys.prototype,`selectedRoom`,void 0),R([D({type:Number})],ys.prototype,`rangeStart`,void 0),R([D({type:Number})],ys.prototype,`rangeEnd`,void 0),R([D({type:String})],ys.prototype,`activeQuick`,void 0),R([D({attribute:!1})],ys.prototype,`data`,void 0),R([D({type:String})],ys.prototype,`language`,void 0),R([O()],ys.prototype,`_diagLoading`,void 0),ys=R([E(`rs-analytics-toolbar`)],ys);var bs=9e5;function xs(e,t){let n=[...e].sort((e,t)=>e.ts-t.ts),r=[];return n.forEach((e,i)=>{if(!t(e))return;let a=e.ts*1e3,o=n[i+1],s=o?Math.min(o.ts*1e3,a+bs):a,c=r[r.length-1];c&&a<=c[1]?c[1]=Math.max(c[1],s):r.push([a,s])}),r}T(),k(),z();var Ss=class extends w{constructor(...e){super(...e),this.icon=``,this.label=``,this.value=``,this.sub=``,this.info=``,this.pending=!1,this.tone=`default`}static{this.styles=[L,l`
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
    `]}render(){return x`<div class="tile">
      <div class="head">
        ${this.icon?x`<ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon>`:C}
        <span class="label">${this.label}</span>
        ${this.info?x`<rs-info-icon>${this.info}<slot name="info"></slot></rs-info-icon>`:C}
      </div>
      <div class="value">${this.value}</div>
      ${this.sub?x`<div class="sub">${this.sub}</div>`:C}
      <div class="visual"><slot name="visual" @slotchange=${this._onVisualSlot}></slot></div>
    </div>`}_onVisualSlot(e){let t=e.target;t.parentElement?.classList.toggle(`filled`,t.assignedNodes().length>0)}};R([D({type:String})],Ss.prototype,`icon`,void 0),R([D({type:String})],Ss.prototype,`label`,void 0),R([D({type:String})],Ss.prototype,`value`,void 0),R([D({type:String})],Ss.prototype,`sub`,void 0),R([D({type:String})],Ss.prototype,`info`,void 0),R([D({type:Boolean,reflect:!0})],Ss.prototype,`pending`,void 0),R([D({type:String,reflect:!0})],Ss.prototype,`tone`,void 0),Ss=R([E(`rs-stat-tile`)],Ss),T(),k(),z();var Cs=[`cheap`,`normal`,`expensive`],ws=132,Ts=12,Es=.5,Ds=class extends w{constructor(...e){super(...e),this.stats=null,this.points=[],this.rangeStart=0,this.rangeEnd=0,this.bandSides=`both`,this.canHeat=!0,this.canCool=!1,this.hasWindowSensor=!1,this.showPrice=!1,this.language=`en`}render(){let e=this.stats;if(!e||e.hours<=0)return C;let t=this.language;return x`
      <rs-list-card
        .heading=${A(`analytics.summary`,t)}
        .info=${A(`analytics.info.summary`,t,{tolerance:this._delta(Es)})}
      >
        <div class="wrap">
          <div class="body">
            ${this._renderComfort(e)}
            <div class="tiles">
              ${this.canHeat||e.heating_hours>0?this._runTile(`heat`,e.heating_hours,e.heating_starts,e.heat_overshoot):C}
              ${this.canCool||e.cooling_hours>0?this._runTile(`cool`,e.cooling_hours,e.cooling_starts,e.cool_overshoot):C}
              ${this.hasWindowSensor||e.window_hours>0?this._windowTile(e):C}
              ${e.price&&this.showPrice?this._priceTiles(e.price):C}
            </div>
          </div>
        </div>
      </rs-list-card>
    `}_renderComfort(e){let t=this.language,n=e.comfort;if(!n)return x`<div class="comfort">
        ${this._ring([])}
        <p class="pending">${A(`analytics.comfort_pending`,t)}</p>
      </div>`;let r=Math.floor(n.within_pct),i=this.bandSides!==`cool`,a=this.bandSides!==`heat`,o=[[`within`,A(`analytics.comfort_on_target`,t),r]];i&&o.push([`cold`,A(`analytics.comfort_below`,t),n.below_pct]),a&&o.push([`warm`,A(`analytics.comfort_above`,t),n.above_pct]);let s=[];return i&&s.push([`var(--rs-cool)`,n.below_pct]),s.push([`var(--rs-ok)`,n.within_pct]),a&&s.push([`var(--rs-heat)`,n.above_pct]),x`<div class="comfort">
      ${this._ring(s,r)}
      <div class="legend">
        ${o.map(([e,t,n])=>x`<div class="legend-row">
              <i class="key ${e}"></i><span>${t}</span
              ><b>${N(e===`within`?n:Math.round(n))}</b>
            </div>`)}
        ${n.miss_deviation==null?C:x`<div class="miss">
                ${A(`analytics.miss_deviation`,t,{value:this._delta(n.miss_deviation)})}
              </div>`}
      </div>
    </div>`}_ring(e,t){let n=ws/2-Ts/2-2,r=2*Math.PI*n,i=e.filter(([,e])=>e>0),a=i.length>1?2.5:0,o=0,s=i.map(([e,t])=>{let i=t/100*r,s=Math.max(i-a,2),c=S`<circle
        cx=${ws/2}
        cy=${ws/2}
        r=${n}
        fill="none"
        stroke=${e}
        stroke-width=${Ts}
        stroke-dasharray="${s} ${r}"
        stroke-dashoffset=${-o}
        transform="rotate(-90 ${ws/2} ${ws/2})"
      />`;return o+=i,c});return x`<div class="ring" aria-hidden="true">
      <svg width=${ws} height=${ws} viewBox="0 0 ${ws} ${ws}">
        <circle
          cx=${ws/2}
          cy=${ws/2}
          r=${n}
          fill="none"
          stroke="var(--rs-fill-strong)"
          stroke-width=${Ts}
        />
        ${s}
      </svg>
      ${t==null?C:x`<div class="ring-center">
              <span class="ring-value">${N(t)}</span>
              <span class="ring-label">${A(`analytics.comfort_within`,this.language)}</span>
            </div>`}
    </div>`}_runTile(e,t,n,r){let i=this.language,a=n>0||t<=0?[A(n===1?`analytics.run`:`analytics.runs`,i,{count:M(n)})]:[];r&&a.push(A(e===`cool`?`analytics.overshoot_cool`:`analytics.overshoot_heat`,i,{value:this._delta(r.mean),max:this._delta(r.max)}));let o=e===`heat`?`heating`:`cooling`;return x`<rs-stat-tile
      .icon=${e===`heat`?`mdi:fire`:`mdi:snowflake`}
      tone=${e}
      .label=${A(e===`heat`?`analytics.heating_period`:`analytics.cooling_period`,i)}
      .value=${kt(t,this.language)}
      .sub=${a.join(` · `)}
    >
      ${this._strip(xs(this.points,e=>e.mode===o),e===`heat`?`var(--rs-heat)`:`var(--rs-cool)`)}
    </rs-stat-tile>`}_windowTile(e){return x`<rs-stat-tile
      icon="mdi:window-open-variant"
      .label=${A(`analytics.window_open_period`,this.language)}
      .value=${kt(e.window_hours,this.language)}
    >
      ${this._strip(xs(this.points,e=>e.window_open),`var(--secondary-text-color)`)}
    </rs-stat-tile>`}_priceTiles(e){let t=this.language,n=e.shifted_hours>0?A(`analytics.price_shifted`,t,{value:kt(e.shifted_hours,this.language)}):``,r=[[`heating`,e.heating_hours],[`cooling`,e.cooling_hours]].filter(([,e])=>Cs.some(t=>(e[t]??0)>0));return r.length===0?n?x`<rs-stat-tile
            icon="mdi:cash-clock"
            .label=${A(`analytics.price`,t)}
            .value=${kt(e.shifted_hours,this.language)}
            .sub=${A(`analytics.price_shifted_short`,t)}
          ></rs-stat-tile>`:C:r.map(([e,r],i)=>{let a=Cs.reduce((e,t)=>e+(r[t]??0),0),o=e=>`${N(100*(r[e]??0)/a)} ${A(`settings.price_level_${e}`,t)}`,s=Cs.filter(e=>(r[e]??0)>0),c=s.filter(e=>e!==`cheap`).map(o);return i===0&&n&&c.push(n),x`<rs-stat-tile
        icon="mdi:cash-clock"
        .label=${A(e===`heating`?`analytics.price_heating`:`analytics.price_cooling`,t)}
        .value=${o(`cheap`)}
        .sub=${c.join(` · `)}
      >
        <div slot="visual">
          <div class="split">
            ${s.map(e=>x`<i class="level-${e}" style="flex: ${r[e]??0}"></i>`)}
          </div>
          <div class="levels">
            ${s.map(e=>x`<span
                  ><i class="key level-${e}"></i>${A(`settings.price_level_${e}`,t)}</span
                >`)}
          </div>
        </div>
      </rs-stat-tile>`})}_strip(e,t){let n=this.rangeStart,r=Math.max(this.rangeEnd-n,1),i=e=>Math.min(Math.max((e-n)/r*100,0),100),a=Zo(this.hass),o=rs(n,this.rangeEnd,a)?as:is;return x`<div slot="visual" aria-hidden="true">
      <div class="strip">
        ${e.filter(([e,t])=>t>n&&e<this.rangeEnd).map(([e,n])=>x`<i
                style="left: ${i(e)}%; width: ${i(n)-i(e)}%; background: ${t}"
              ></i>`)}
      </div>
      <div class="axis">
        <span>${o(n,a)}</span><span>${o(this.rangeEnd,a)}</span>
      </div>
    </div>`}_delta(e){return`${M(I(e,this.hass),1)} ${P(this.hass)}`}static{this.styles=[L,l`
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
        width: ${ws}px;
        height: ${ws}px;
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
    `]}};R([D({attribute:!1})],Ds.prototype,`hass`,void 0),R([D({attribute:!1})],Ds.prototype,`stats`,void 0),R([D({attribute:!1})],Ds.prototype,`points`,void 0),R([D({type:Number})],Ds.prototype,`rangeStart`,void 0),R([D({type:Number})],Ds.prototype,`rangeEnd`,void 0),R([D({type:String})],Ds.prototype,`bandSides`,void 0),R([D({type:Boolean})],Ds.prototype,`canHeat`,void 0),R([D({type:Boolean})],Ds.prototype,`canCool`,void 0),R([D({type:Boolean})],Ds.prototype,`hasWindowSensor`,void 0),R([D({type:Boolean})],Ds.prototype,`showPrice`,void 0),R([D({type:String})],Ds.prototype,`language`,void 0),Ds=R([E(`rs-analytics-summary`)],Ds);var Os={veryDry:30,dry:40,humid:60,veryHumid:70},ks=20,As=80;function js(e){return e<Os.veryDry?`very_dry`:e<Os.dry?`dry`:e<=Os.humid?`good`:e<=Os.veryHumid?`humid`:`very_humid`}function Ms(e,t){let n=js(e);return n===`good`?t.good:n===`dry`||n===`humid`?t.fair:t.poor}function Ns(e,t,n){let r=[],i=t.length>0?t[0][0]:0,a=null;for(let[e,o]of t){let t=Ms(o,n);t!==a&&(a!==null&&r.push({gte:i,lt:e,color:a}),i=e,a=t)}return a!==null&&r.push({gte:i,lte:t[t.length-1][0],color:a}),{type:`piecewise`,show:!1,seriesId:e,dimension:0,pieces:r}}function Ps(e,t){let n=ks,r=As;for(let t of e)t.humidity!=null&&(n=Math.min(n,t.humidity),r=Math.max(r,t.humidity));return{type:`value`,gridIndex:t,min:Math.max(Math.floor(n/20)*20,0),max:Math.min(Math.ceil(r/20)*20,100),interval:20}}var Fs=[{id:`override`,color:`rgb(233, 30, 99)`,label:`analytics.reason_group.override`,reasons:[`override`]},{id:`absence`,color:`rgb(96, 125, 139)`,label:`analytics.reason_group.absence`,reasons:[`vacation`,`away`,`vacant`]},{id:`mold`,color:`rgb(121, 85, 72)`,label:`analytics.reason_group.mold`,reasons:[`mold`]}],Is={override:`analytics.reason.override`,vacation:`analytics.reason.vacation`,away:`analytics.reason.away`,vacant:`analytics.reason.vacant`,mold:`analytics.reason.mold`,price:`analytics.reason.price`},Ls=e=>e!=null&&e in Is;function Rs(e){let t=Ls(e.target_reason)?[e.target_reason]:[];return e.price_shift&&t.push(`price`),(e.mold_boost??0)>0&&t.push(`mold`),t}var zs=108e5,Bs=`rgb(233, 30, 99)`,Vs=300,Hs=22,Us=24,Ws=24,Gs={outdoor:{height:68,series:`outdoor_temp`},humidity:{height:84,series:`humidity`},co2:{height:68,series:`co2`},price:{height:68,series:`price`}},Ks=[`outdoor`,`humidity`,`co2`,`price`],qs=`rgb(128, 128, 128)`,Js=.5,Ys=100,Xs=56,Zs=28,Qs=`rgba(128, 128, 128, 0.6)`,$s=.06,ec={temp:`#212121`,prediction:`#727272`,target:`#4caf50`,heat:`#ff8100`,cool:`#2b9af9`,neutral:`#727272`};function tc(e,t,n){return{dataZoom:[{id:`dataZoom`,type:`inside`,xAxisIndex:e,filterMode:`none`,zoomOnMouseWheel:t?!0:`ctrl`,moveOnMouseWheel:!t&&`shift`,moveOnMouseMove:t&&n,preventDefaultMouseMove:t&&n}],toolbox:{show:!t,top:2**53-1,left:2**53-1,feature:{dataZoom:{show:!0,xAxisIndex:e,yAxisIndex:!1,filterMode:`none`,showTitle:!1}},iconStyle:{opacity:0}}}}var nc={main:`analytics.temperature`,outdoor:`analytics.panel_outdoor`,humidity:`analytics.humidity`,co2:`analytics.co2`,price:`analytics.price`};function rc(e,t,n){let r=A(nc[e],t),i=e===`humidity`?`%`:e===`co2`?`ppm`:e===`price`?n.price:n.temp;return i?`${r} (${i})`:r}function ic(e){let t=oc(e);return[Hs,...e.map((n,r)=>t-Ws-sc(e.slice(r+1))-Gs[n].height)]}function ac(e,t){let n=[],r=e.filter(e=>e.price!=null),i=r.length>0?r[0].ts*1e3:0,a=null;for(let e of r){let r=t[e.price_level===`cheap`||e.price_level===`expensive`?e.price_level:`normal`];r!==a&&(a!==null&&n.push({gte:i,lt:e.ts*1e3,color:a}),i=e.ts*1e3,a=r)}return a!==null&&n.push({gte:i,lte:r[r.length-1].ts*1e3,color:a}),{type:`piecewise`,show:!1,seriesId:`price`,dimension:0,pieces:n}}function oc(e){return e.length===0?Vs:274+sc(e)+Ws}function sc(e){return e.reduce((e,t)=>e+Gs[t].height+Us,0)}function cc(e,t){return Ks.filter(n=>{let r=Gs[n].series;return!t.has(r)&&e.some(e=>e.id===r)})}function lc(e,t){return e.flatMap(e=>{let{panel:n,...r}=e;if(n==null)return[r];let i=t.indexOf(n)+1;return i>0?[{...r,xAxisIndex:i,yAxisIndex:i}]:[]})}function uc(e,t){let n=[];return e.forEach((r,i)=>{let a=r.ts*1e3,o=t(r);if(o==null){n.push([a,null]);return}let s=e[i+1],c=s?s.ts*1e3:a,l=Math.min(c,a+bs);n.push([a,o]),l>a&&(l<c||t(s)!==o)&&n.push([l,o],[l,null])}),n}var dc=e=>e.some(([,e])=>e!=null);function fc(e,t,n,r){let i={stack:e,step:`end`,showSymbol:!1,lineStyle:{width:0},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1,silent:!0};return[{...i,id:`${e}_base`,type:`line`,name:``,data:t},{...i,id:e,type:`line`,...r,data:n}]}function pc(e,t){let{hass:n,language:r,chartAnchor:i,forecast:a,isOutdoor:o,targetBand:s}=t,c=t.colors??ec,l=e=>F(e,n),u=[],d=[],f=[],p=[],m=[],h=[],g=[],_=[],ee=[],v=[],te=[],y=[],ne=[],re=[],ie=I(Js,n),ae=I(Ys,n),oe=e=>{let t=e.ts*1e3,n=s!==`cool`&&e.heat_target!=null?l(e.heat_target)-ie:null,r=s!==`heat`&&e.cool_target!=null?l(e.cool_target)+ie:null,i=s===`cool`?r==null?null:r-ae:n,a=s===`heat`?n==null?null:n+ae:r;i!=null&&a!=null&&a>=i?(ee.push([t,i]),v.push([t,a-i])):(ee.push([t,null]),v.push([t,null])),te.push([t,n==null?null:n-ae]),y.push([t,n==null?null:ae]),ne.push([t,r]),re.push([t,r==null?null:ae])};for(let t of e){let e=t.ts*1e3;t.room_temp!==null&&u.push([e,l(t.room_temp)]),!o&&t.target_temp!==null&&d.push([e,l(t.target_temp)]),o||p.push([e,t.predicted_temp==null?null:l(t.predicted_temp)]),t.outdoor_temp!==null&&m.push([e,l(t.outdoor_temp)]),!o&&t.device_setpoint!=null&&h.push([e,l(t.device_setpoint)]),t.humidity!=null&&g.push([e,t.humidity]),t.co2!=null&&_.push([e,t.co2]),s&&!o&&oe(t)}for(let e of a??[]){let t=e.ts*1e3;!o&&e.target_temp!==null&&d.push([t,l(e.target_temp)]),!o&&e.predicted_temp!==null&&f.push([t,l(e.predicted_temp)]),s&&!o&&oe(e)}let b=[{id:`room_temp`,type:`line`,name:A(`analytics.temperature`,r),color:c.temp,data:u,showSymbol:!1,smooth:!0,lineStyle:{width:2},yAxisIndex:0}];if(!o){b.push({id:`target_temp`,type:`line`,name:A(`analytics.target`,r),color:c.target,data:d,showSymbol:!1,smooth:!1,step:`end`,lineStyle:{width:2,type:`dashed`},yAxisIndex:0});for(let t of Fs){let n=uc(e,e=>e.target_temp!=null&&Rs(e).some(e=>t.reasons.includes(e))?l(e.target_temp):null);dc(n)&&b.push({id:`target_reason_${t.id}`,type:`line`,name:A(t.label,r),color:t.color,data:n,showSymbol:!1,lineStyle:{width:3},yAxisIndex:0,connectNulls:!1})}}dc(v)&&b.push(...fc(`target_band`,ee,v,{name:A(`analytics.target_band`,r),color:c.target,areaStyle:{color:c.target,opacity:.1}}));for(let[e,t,n,r]of[[`cold`,te,y,c.cool],[`warm`,ne,re,c.heat]])dc(n)&&b.push(...fc(`target_band_${e}`,t,n,{name:``,areaStyle:{color:r,opacity:.07}}));p.some(([,e])=>e!==null)&&b.push({id:`backtest_temp`,type:`line`,name:A(`analytics.backtest`,r),color:c.neutral,data:p,showSymbol:!1,connectNulls:!1,lineStyle:{width:1.5,type:`dashed`,opacity:.8},yAxisIndex:0}),f.length>0&&b.push({id:`predicted_temp`,type:`line`,name:A(`analytics.prediction`,r),color:c.prediction,data:f,showSymbol:!1,smooth:!0,lineStyle:{width:2,type:`dotted`},yAxisIndex:0}),h.length>0&&b.push({id:`device_target`,type:`line`,name:A(`analytics.device_setpoint`,r),color:`rgb(156, 39, 176)`,data:h,showSymbol:!1,smooth:!1,step:`end`,lineStyle:{width:1,type:`dashed`},yAxisIndex:0}),_.length>0&&b.push({id:`co2`,type:`line`,name:A(`analytics.co2`,r),color:c.neutral,data:_,showSymbol:!1,smooth:!0,lineStyle:{width:1.5},panel:`co2`}),m.length>0&&b.push({id:`outdoor_temp`,type:`line`,name:A(`analytics.outdoor`,r),color:c.neutral,data:m,showSymbol:!1,smooth:!0,lineStyle:{width:1.5},panel:`outdoor`});let se=t=>uc(e,e=>t(e)?999:null),ce=se(e=>e.mode===`heating`),le=se(e=>e.mode===`cooling`),ue=se(e=>e.window_open),de=dc(ce),fe=dc(le),pe=dc(ue);if(de&&b.push({id:`heating_events`,type:`line`,name:A(`analytics.heating_period`,r),color:c.heat,data:ce,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.heat,opacity:.55,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),fe&&b.push({id:`cooling_events`,type:`line`,name:A(`analytics.cooling_period`,r),color:c.cool,data:le,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.cool,opacity:.55,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),pe&&b.push({id:`window_events`,type:`line`,name:A(`analytics.window_open_period`,r),color:c.neutral,data:ue,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:c.neutral,opacity:.12,origin:`start`},tooltip:{show:!1},yAxisIndex:0,z:-1,connectNulls:!1}),g.length>0){b.push({id:`humidity`,type:`line`,name:A(`analytics.humidity`,r),color:Bs,data:g,showSymbol:!1,smooth:!0,lineStyle:{width:2},panel:`humidity`});let e=t.rangeStart,n=i+zs,a=Os.humid-Os.dry;b.push({id:`humidity_band_base`,type:`line`,name:``,data:[[e,Os.dry],[n,Os.dry]],stack:`humidity_band`,showSymbol:!1,lineStyle:{width:0},tooltip:{show:!1},silent:!0,z:-1,panel:`humidity`},{id:`humidity_band`,type:`line`,name:``,data:[[e,a],[n,a]],stack:`humidity_band`,showSymbol:!1,lineStyle:{width:0},areaStyle:{color:`rgba(76, 175, 80, 0.12)`},tooltip:{show:!1},silent:!0,z:-1,panel:`humidity`}),b.push({id:`humidity_limits`,type:`line`,name:``,color:`rgba(128, 128, 128, 0.6)`,data:[[e,Os.dry],[n,Os.dry],[n,null],[e,Os.humid],[n,Os.humid]],showSymbol:!1,lineStyle:{width:1,type:`dashed`},panel:`humidity`,tooltip:{show:!1},silent:!0,connectNulls:!1,z:-1})}let me=e.flatMap(e=>e.price==null?[]:[[e.ts*1e3,e.price]]);me.length>0&&t.showPrice!==!1&&!o&&b.push({id:`price`,type:`line`,name:A(`analytics.price`,r),color:qs,data:me,showSymbol:!1,step:`end`,lineStyle:{width:2},areaStyle:{opacity:.15,origin:`start`},panel:`price`});let he={type:`line`,name:``,color:Qs,data:[[i,-999],[i,999]],showSymbol:!1,lineStyle:{width:1,type:`dashed`},tooltip:{show:!1},z:-2};for(let e of Ks)b.some(t=>t.panel===e)&&(pe&&b.push({...b.find(e=>e.id===`window_events`),id:`window_events_${e}`,panel:e}),b.push({...he,id:`now_marker_${e}`,panel:e}));return b.push({...he,id:`now_marker`,yAxisIndex:0}),b}function mc(e,t,n){let r=t+(n-t)*$s;return e.map(e=>e.id===`heating_events`||e.id===`cooling_events`?{...e,data:e.data.map(([e,t])=>[e,t==null?null:r])}:e)}function hc(e,t,n){let{hass:r,language:i,chartAnchor:a,rangeStart:o,rangeEnd:s}=n,c=n.panels??[],l=P(r),u={type:`value`,axisLabel:gc(l,r)};if(e.length>0){let t=1/0,n=-1/0;for(let r of e)r<t&&(t=r),r>n&&(n=r);let r=n-t,i=Math.max(r*.1,.5);u.min=Math.floor(t-i),u.max=Math.ceil(n+i)}let d={type:`time`,min:o,max:Math.abs(s-Date.now())<36e5?a+zs:s};return{...c.length>0?{xAxis:[{...d,axisLabel:{show:!1},axisTick:{show:!1}},...c.map((e,t)=>({...d,gridIndex:t+1,...t<c.length-1?{axisLabel:{show:!1},axisTick:{show:!1}}:{}}))],yAxis:[u,...c.map((e,i)=>yc(e,t,i+1,r,n.priceUnit??``))],axisPointer:{link:[{xAxisIndex:`all`}]},grid:[{top:Hs,left:Xs,right:Zs,bottom:Ws+sc(c),outerBoundsMode:`none`},...c.map((e,t)=>({left:Xs,right:Zs,bottom:Ws+sc(c.slice(t+1)),height:Gs[e].height,outerBoundsMode:`none`}))]}:{xAxis:d,yAxis:u,grid:{top:Hs,left:10,right:10,bottom:5,containLabel:!0}},...tc(c.map((e,t)=>t+1).concat(0),n.touch??!1,n.zoomed??!1),tooltip:{trigger:`axis`,axisPointer:{snap:!1},valueFormatter:e=>e==null?``:`${M(e,1)}\u00A0${l}`,formatter:e=>{if(!Array.isArray(e)||e.length===0)return``;let a=Zo(r),c=(rs(o,s,a)?as:os)(e[0].value[0],a),u=n.hidden??new Set,d=`<div style="font-weight:500;margin-bottom:4px">${c}</div>`,f=new Map,p=e=>Ks.find(t=>Gs[t].series===e)??`main`,m=null,h=null,g=e[0].value[0]/1e3,_=null,ee=1/0;for(let e of t){let t=Math.abs(e.ts-g);t<ee&&(ee=t,_=e)}for(let t of e){let e=t.seriesId??``;if(e.endsWith(`_events`)||e.startsWith(`target_band`)||e.startsWith(`target_reason_`)||e.startsWith(`humidity_band`)||e===`humidity_limits`||u.has(e))continue;let r=t.value?.[1];if(r==null)continue;let a=`${M(r,1)}\u00A0${l}`;if(e===`humidity`){let e=js(r);a=`${Math.round(r)}\u00A0%`,e!==`good`&&(a+=` (${A(`analytics.humidity_${e}`,i)})`)}if(e===`co2`&&(a=`${M(r,0)} ppm`),e===`price`){a=new Intl.NumberFormat(j,{maximumSignificantDigits:4}).format(r),n.priceUnit&&(a+=`\u00A0${n.priceUnit}`);let e=_?.price_level;(e===`cheap`||e===`normal`||e===`expensive`)&&(a+=` (${A(`settings.price_level_${e}`,i)})`)}if(e===`target_temp`&&_){let e=Rs(_).map(e=>A(Is[e],i));e.length>0&&(a+=` (${e.join(`, `)})`)}let o=p(e),s=f.get(o)??[];s.push(`<div>${t.color?`<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${t.color};margin-right:6px"></span>`:``}${t.seriesName}: ${a}</div>`),f.set(o,s),t.seriesId===`room_temp`&&(m=r),t.seriesId===`backtest_temp`&&(h=r)}if(d+=(f.get(`main`)??[]).join(``),m!==null&&h!==null){let e=m-h,t=e>=0?`+`:``;d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px">${A(`analytics.backtest_delta`,i)}: ${t}${M(e,2)}\u00A0${l}</div>`}for(let e of Ks){let t=f.get(e);t&&(d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px">${t.join(``)}</div>`)}if(_){let e=[];if(_.mode===`heating`){let t=_.heating_power;t!=null&&t>0&&t<100?e.push(`${A(`analytics.heating_period`,i)} ${N(t)}`):e.push(A(`analytics.heating_period`,i))}else _.mode===`cooling`&&e.push(A(`analytics.cooling_period`,i));_.window_open&&e.push(A(`analytics.window_open_period`,i)),e.length>0&&(d+=`<div style="border-top:1px solid rgba(128,128,128,0.3);margin-top:4px;padding-top:4px;opacity:0.75">${e.join(` · `)}</div>`),_.blind_position!=null&&(d+=`<div style="opacity:0.75">${A(`analytics.blind_position`,i)} ${N(_.blind_position)}</div>`)}let v=document.createElement(`div`);return v.innerHTML=d,v}}}}function gc(e,t,n={}){let r=new Intl.NumberFormat(j,{maximumFractionDigits:1,...n});return{formatter:t=>e?`${r.format(t)}\u00A0${e}`:r.format(t)}}function _c(e,t,n){let r=e.map(e=>e.outdoor_temp).filter(e=>e!=null).map(e=>F(e,n)),i=r.length>0?r.reduce((e,t)=>Math.min(e,t)):0,a=r.length>0?r.reduce((e,t)=>Math.max(e,t)):10;return{type:`value`,gridIndex:t,min:Math.floor(i-1),max:Math.ceil(a+1),splitNumber:2,axisLabel:gc(P(n),n)}}function vc(e,t,n){let r=e.reduce((e,t)=>t.co2==null?e:Math.max(e,t.co2),1e3),i=Math.ceil(r/500)*500;return{type:`value`,gridIndex:t,min:400,max:i,interval:(i-400)/2,axisLabel:gc(``,n,{maximumFractionDigits:0})}}function yc(e,t,n,r,i){if(e===`humidity`)return{...Ps(t,n),axisLabel:gc(`%`,r)};if(e===`outdoor`)return _c(t,n,r);if(e===`co2`)return vc(t,n,r);let a=t.map(e=>e.price).filter(e=>e!=null),o=a.length>0?a.reduce((e,t)=>Math.min(e,t)):0,s=a.length>0?a.reduce((e,t)=>Math.max(e,t)):1,c=Math.max(s-o,Math.abs(s)*.1,1e-6),l=10**Math.floor(Math.log10(c));return{type:`value`,gridIndex:n,min:Math.floor(o/l)*l,max:Math.ceil(s/l)*l,splitNumber:2,axisLabel:gc(i.split(`/`)[0].trim(),r,{maximumFractionDigits:void 0,maximumSignificantDigits:3})}}T(),k(),z();var bc={target_band_base:`target_temp`,target_band:`target_temp`,target_band_cold_base:`target_temp`,target_band_cold:`target_temp`,target_band_warm_base:`target_temp`,target_band_warm:`target_temp`,humidity_limits:`humidity`,humidity_band_base:`humidity`,humidity_band:`humidity`},xc=(e,t=!1)=>e.startsWith(`window_events_`)?`window_events`:t&&e===`backtest_temp`?`predicted_temp`:bc[e]??e,Sc=(e,t=!1)=>!(e in bc)&&!(t&&e===`backtest_temp`)&&!e.startsWith(`window_events_`)&&!e.startsWith(`now_marker`),Cc=e=>e.some(e=>e.id===`predicted_temp`),wc=class extends w{constructor(...e){super(...e),this.data=null,this.rangeStart=0,this.rangeEnd=0,this.chartAnchor=0,this.language=`en`,this.isOutdoor=!1,this.targetBand=null,this.showPrice=!1,this._hiddenSeries=new Set([`device_target`]),this._chartInfoExpanded=!1,this._zoomed=!1,this._touch=matchMedia(`(pointer: coarse)`).matches,this._chart=null}updated(e){super.updated(e),this._armZoom()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._armRetry),this._chart=null}_armZoom(e=0){clearTimeout(this._armRetry);let t=this.renderRoot.querySelector(`ha-chart-base`),n=t?.chart;n?(n!==this._chart&&(this._chart=n,n.on(`datazoom`,()=>{let e=n.getOption().dataZoom?.find(e=>e.id===`dataZoom`);this._zoomed=!!e&&(e.start>0||e.end<100)})),this._touch||n.dispatchAction({type:`takeGlobalCursor`,key:`dataZoomSelect`,dataZoomSelectActive:!0})):t&&e<20&&(this._armRetry=window.setTimeout(()=>this._armZoom(e+1),150))}render(){let e=this.language,t=this.data?[...this.data.history,...this.data.detail]:[],n=[...t,...this.data?.forecast??[]],r={hass:this.hass,language:e,chartAnchor:this.chartAnchor,rangeStart:this.rangeStart,rangeEnd:this.rangeEnd,forecast:this.data?.forecast,isOutdoor:this.isOutdoor,targetBand:this.targetBand,priceUnit:this.data?.price_unit??``,touch:this._touch,zoomed:this._zoomed,colors:this._chartColors(),hidden:this._hiddenSeries,showPrice:this.showPrice},i=t.length>0?pc(t,r):[],a=cc(i,this._hiddenSeries);r.panels=a;let o=[],s=[],c=lc(i,a),l=Cc(i),u=c.map(e=>{let t=e.id,n=e.lineStyle||{},r=!t.endsWith(`_events`)&&!t.startsWith(`target_band`)&&t!==`now_marker`&&!e.xAxisIndex;if(r&&t!==`device_target`)for(let t of e.data)t&&t[1]!=null&&s.push(t[1]);if(this._hiddenSeries.has(xc(t,l))){let t={...e,lineStyle:{...n,width:0,opacity:0}};return e.areaStyle&&(t.areaStyle={...e.areaStyle,opacity:0}),t}if(r)for(let t of e.data)t&&t[1]!=null&&o.push(t[1]);let i={...e,lineStyle:{...n,opacity:1}};if(e.areaStyle){let t=e.areaStyle;i.areaStyle={...t,opacity:t.opacity??1}}return i}),d=hc(o.length>0?o:s,n,r),f=Array.isArray(d.yAxis)?d.yAxis[0]:d.yAxis,p=f.min!=null&&f.max!=null?mc(u,f.min,f.max):u.filter(e=>e.id!==`heating_events`&&e.id!==`cooling_events`),m=[],h=u.find(e=>e.id===`humidity`);h&&m.push(Ns(`humidity`,h.data,this._humidityColors())),a.includes(`price`)&&m.push(ac(t,this._priceColors())),m.length>0&&(d.visualMap=m);let g=ic(a);return x`
      <rs-list-card unclipped .heading=${A(`analytics.history_chart`,e)}>
        <rs-info-icon
          slot="header-extras"
          disclosure
          .label=${A(`analytics.chart_info_title`,e)}
          .expanded=${this._chartInfoExpanded}
          @info-toggle=${()=>{this._chartInfoExpanded=!this._chartInfoExpanded}}
        ></rs-info-icon>
        ${this._chartInfoExpanded?x`<div class="chart-info-panel">
                ${this._renderMarkdown(A(`analytics.chart_info_body`,e,{tolerance:`${M(I(.5,this.hass),1)} ${P(this.hass)}`}))}
              </div>`:C}
        ${t.length>0?x`
                <div class="chart-wrap">
                  <ha-chart-base
                    .hass=${this.hass}
                    .data=${p}
                    .options=${d}
                    .height=${`${oc(a)}px`}
                    style="height: ${oc(a)}px; --chart-max-height: ${oc(a)}px"
                  ></ha-chart-base>
                  ${[`main`,...a].map((t,n)=>x`<div class="panel-title" style="top: ${g[n]-17}px">
                        ${rc(t,e,{temp:P(this.hass),price:this.data?.price_unit??``})}
                      </div>`)}
                </div>
                ${this._renderSeriesLegend(i)}
                <div class="zoom-hint">
                  ${A(this._touch?`analytics.zoom_hint_touch`:`analytics.zoom_hint`,e)}
                </div>
              `:x`<div class="chart-empty">
                <ha-icon icon="mdi:chart-line"></ha-icon>
                <span>${A(`analytics.no_data`,e)}</span>
              </div>`}
      </rs-list-card>
    `}_renderSeriesLegend(e){let t=Cc(e),n=e.filter(e=>Sc(e.id,t)&&e.name),{good:r,fair:i,poor:a}=this._humidityColors();return x`
      <div class="series-legend">
        ${n.map(e=>{let t=e.id,n=this._hiddenSeries.has(t);return x`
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

`).map(e=>x`<p>
          ${e.split(/(\*\*.*?\*\*)/).map(e=>e.startsWith(`**`)&&e.endsWith(`**`)?x`<strong>${e.slice(2,-2)}</strong>`:e)}
        </p>`)}_toggleSeries(e){let t=new Set(this._hiddenSeries);t.has(e)?t.delete(e):t.add(e),this._hiddenSeries=t}static{this.styles=[L,l`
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
    `]}};R([D({attribute:!1})],wc.prototype,`hass`,void 0),R([D({attribute:!1})],wc.prototype,`data`,void 0),R([D({type:Number})],wc.prototype,`rangeStart`,void 0),R([D({type:Number})],wc.prototype,`rangeEnd`,void 0),R([D({type:Number})],wc.prototype,`chartAnchor`,void 0),R([D({type:String})],wc.prototype,`language`,void 0),R([D({type:Boolean})],wc.prototype,`isOutdoor`,void 0),R([D({attribute:!1})],wc.prototype,`targetBand`,void 0),R([D({type:Boolean})],wc.prototype,`showPrice`,void 0),R([O()],wc.prototype,`_hiddenSeries`,void 0),R([O()],wc.prototype,`_chartInfoExpanded`,void 0),R([O()],wc.prototype,`_zoomed`,void 0),wc=R([E(`rs-analytics-chart`)],wc),T(),k(),z();var Tc=Array.from({length:24},(e,t)=>t),Ec=[0,6,12,18],Dc=190,Oc=300,kc=(e,t)=>`color-mix(in srgb, var(${e}) ${Math.round(30+70*Math.sqrt(t))}%, var(--rs-idle))`,Ac=class extends w{constructor(...e){super(...e),this.rhythm=null,this.rangeStart=0,this.rangeEnd=0,this.language=`en`,this.canHeat=!0,this.canCool=!1,this.hasWindowSensor=!1,this.bandSides=`both`,this._touch=matchMedia(`(pointer: coarse)`).matches,this._view=`activity`,this._tapped=!1,this._popupPressed=!1,this._selected=null,this._closeOnOutside=e=>{e.composedPath().includes(this)||(this._popupPressed=!1,this._selected=null)}}connectedCallback(){super.connectedCallback(),document.addEventListener(`pointerdown`,this._closeOnOutside)}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener(`pointerdown`,this._closeOnOutside)}render(){let e=this.rhythm?.days;if(!e?.length)return C;let t=this.language,n=e.some(e=>e.within!=null),r=n?this._view:`activity`;return x`
      <rs-list-card unclipped .heading=${A(`analytics.rhythm`,t)}>
        <div class="bar">
          <span class="period"
            >${this._formatDay(e[e.length-1].date,{day:`numeric`,month:`short`})} –
            ${this._formatDay(e[0].date,{day:`numeric`,month:`short`})}</span
          >
          ${n?x`<rs-segmented
                  size="sm"
                  wrap
                  .label=${A(`analytics.rhythm_view`,t)}
                  .options=${[{value:`activity`,label:A(`analytics.rhythm_activity`,t)},{value:`comfort`,label:A(`analytics.rhythm_comfort`,t)}]}
                  .value=${r}
                  @value-changed=${this._onView}
                ></rs-segmented>`:C}
        </div>
        <div class="grid-wrap">
          <div
            class="grid"
            role="group"
            tabindex="0"
            aria-label=${A(`analytics.rhythm`,t)}
            @pointermove=${this._onPointer}
            @pointerdown=${this._onPointer}
            @pointerleave=${this._onPointerLeave}
            @keydown=${t=>this._onKey(t,e.length)}
            @blur=${()=>{this._popupPressed||(this._selected=null)}}
          >
            <span></span>
            ${Ec.map(e=>x`<span class="hour-label" style="grid-column: ${e+2} / span 6"
                  >${this._formatHour(e)}</span
                >`)}
            <span></span>
            ${e.map((e,t)=>this._renderRow(e,t,r))}
          </div>
          ${this._selected?this._renderPopup(e):C}
        </div>
        <div class="foot">
          ${this._renderLegend(r,e)}
          <div>
            ${A(this._touch?`analytics.rhythm_hint_touch`:`analytics.rhythm_hint`,t)}
          </div>
          <div class="sr-only" aria-live="polite">${this._selected?this._when(e):``}</div>
        </div>
      </rs-list-card>
    `}_renderRow(e,t,n){let r=Zo(this.hass),i=e.date>=es(this.rangeStart,r)&&e.date<=es(this.rangeEnd,r);return x`
      <button
        class="day-label ${i?`in-range`:``}"
        aria-pressed=${i?`true`:`false`}
        @click=${()=>this._selectDay(e.date)}
      >
        ${this._formatDay(e.date,{weekday:`short`,day:`numeric`})}
      </button>
      ${Tc.map(r=>{let i=this._selected?.row===t&&this._selected.hour===r,a=n===`activity`?this._activityColor(e,r):this._comfortColor(e,r),o=n===`activity`&&(e.window[r]??0)>0;return x`<span
          @click=${t=>this._onCellClick(t,e.date)}
          class="cell ${i?`selected`:``} ${o?`window`:``}"
          data-row=${t}
          data-hour=${r}
          style=${a?`background: ${a}`:``}
        ></span>`})}
      <span class="day-total">${this._rowTotal(e,n)}</span>
    `}_activityColor(e,t){let n=e.heat[t],r=e.cool[t];return n==null||r==null?null:n===0&&r===0?`var(--rs-idle)`:n>=r?kc(`--rs-warm`,n):kc(`--rs-cold`,r)}_comfortColor(e,t){let n=e.below[t],r=e.above[t];return n==null||r==null?null:n===0&&r===0?`var(--rs-on-target)`:n>=r?kc(`--rs-cold`,n):kc(`--rs-warm`,r)}_rowTotal(e,t){if(t===`activity`){let t=e=>e.reduce((e,t)=>e+(t??0),0),n=t(e.heat)+t(e.cool);return n>0?kt(n,this.language):``}return e.within==null?``:N(Math.floor(e.within*100))}_renderLegend(e,t){let n=this.language;if(e===`activity`){let e=e=>t.some(t=>t[e].some(e=>!!e));return x`<div class="legend">
        ${this.canHeat||e(`heat`)?x`<span><i class="key warm"></i>${A(`analytics.heating_period`,n)}</span>`:C}
        ${this.canCool||e(`cool`)?x`<span><i class="key cold"></i>${A(`analytics.cooling_period`,n)}</span>`:C}
        ${this.hasWindowSensor||e(`window`)?x`<span
                ><i class="key window-key"></i>${A(`analytics.window_open_period`,n)}</span
              >`:C}
      </div>`}return x`<div class="legend">
      ${this.bandSides===`cool`?C:x`<span><i class="key cold"></i>${A(`analytics.comfort_below`,n)}</span>`}
      <span><i class="key ok"></i>${A(`analytics.comfort_on_target`,n)}</span>
      ${this.bandSides===`heat`?C:x`<span><i class="key warm"></i>${A(`analytics.comfort_above`,n)}</span>`}
    </div>`}_when(e){let{row:t,hour:n}=this._selected,r=e[t];return r?`${this._formatDay(r.date,{weekday:`short`,day:`numeric`,month:`short`})} · ${this._formatHour(n)}–${this._formatHour((n+1)%24)}`:``}_renderPopup(e){let t=this.language,{row:n,hour:r,x:i,y:a,below:o}=this._selected,s=e[n];if(!s)return C;let c=P(this.hass),l=e=>N(e*100),u=e=>`${on(e,this.hass)}\u00A0${c}`,d=[],f=(e,t,n)=>{t!=null&&d.push([e,n(t)])},p=(e,t)=>f(e,t||null,l);return f(A(`analytics.temperature`,t),s.temp[r],u),p(A(`analytics.comfort_below`,t),s.below[r]),p(A(`analytics.comfort_above`,t),s.above[r]),p(A(`analytics.heating_period`,t),s.heat[r]),p(A(`analytics.cooling_period`,t),s.cool[r]),p(A(`analytics.window_open_period`,t),s.window[r]),f(A(`analytics.humidity`,t),s.humidity[r],e=>N(e)),f(A(`analytics.outdoor`,t),s.outdoor[r],u),x`
      <div
        class="popup floating-surface ${o?`below`:``} ${this._tapped?`tapped`:``}"
        role=${this._tapped?`group`:`tooltip`}
        @pointerdown=${()=>{this._popupPressed=!0}}
        style="left: ${i}px; top: ${a}px; width: ${Dc}px"
      >
        <div class="popup-title">${this._when(e)}</div>
        ${d.length>0?d.map(([e,t])=>x`
                  <div class="popup-line"><span>${e}</span><span>${t}</span></div>
                `):x`<div class="popup-line">${A(`analytics.rhythm_no_values`,t)}</div>`}
        ${this._tapped?x`<button class="popup-action" @click=${()=>this._selectDay(s.date)}>
                ${A(`analytics.rhythm_show_day`,t)}
              </button>`:C}
      </div>
    `}_selectDay(e){this._popupPressed=!1,this._selected=null,this.dispatchEvent(new CustomEvent(`day-selected`,{detail:e}))}_onCellClick(e,t){e.pointerType===`mouse`&&this._selectDay(t)}_formatDay(e,t){return ss(e,t)}_formatHour(e){return new Intl.DateTimeFormat(j,{hour:`numeric`}).format(new Date(2026,0,1,e))}_onView(e){e.stopPropagation(),this._view=e.detail.value}_onPointer(e){e.type===`pointerdown`&&(this._tapped=e.pointerType!==`mouse`,this._popupPressed=!1);let t=e.target.closest(`[data-row]`);if(!t)return;let n=Number(t.dataset.row),r=Number(t.dataset.hour);(this._selected?.row!==n||this._selected.hour!==r)&&this._select(n,r)}_select(e,t){let n=this.renderRoot.querySelector(`[data-row="${e}"][data-hour="${t}"]`),r=this.renderRoot.querySelector(`.grid-wrap`);if(!n||!r)return;let i=n.getBoundingClientRect(),a=r.getBoundingClientRect();this._selected={row:e,hour:t,x:Math.min(Math.max(i.left+i.width/2-a.left,99),a.width-99),y:(i.top<Oc?i.bottom:i.top)-a.top,below:i.top<Oc}}_onPointerLeave(e){e.pointerType===`mouse`&&(this._selected=null)}_onKey(e,t){let n={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};if(e.key===`Escape`&&(this._selected=null),e.key===`Enter`&&this._selected){let e=this.rhythm?.days[this._selected.row];e&&this._selectDay(e.date);return}let r=n[e.key];if(!r)return;e.preventDefault();let{row:i,hour:a}=this._selected??{row:0,hour:0};this._select(Math.min(Math.max(i+r[0],0),t-1),Math.min(Math.max(a+r[1],0),23))}static{this.styles=[L,Tn,Dn,l`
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
    `]}};R([D({attribute:!1})],Ac.prototype,`hass`,void 0),R([D({attribute:!1})],Ac.prototype,`rhythm`,void 0),R([D({type:Number})],Ac.prototype,`rangeStart`,void 0),R([D({type:Number})],Ac.prototype,`rangeEnd`,void 0),R([D({type:String})],Ac.prototype,`language`,void 0),R([D({type:Boolean})],Ac.prototype,`canHeat`,void 0),R([D({type:Boolean})],Ac.prototype,`canCool`,void 0),R([D({type:Boolean})],Ac.prototype,`hasWindowSensor`,void 0),R([D({type:String})],Ac.prototype,`bandSides`,void 0),R([O()],Ac.prototype,`_view`,void 0),R([O()],Ac.prototype,`_tapped`,void 0),R([O()],Ac.prototype,`_selected`,void 0),Ac=R([E(`rs-analytics-rhythm`)],Ac),T(),k(),z();var jc=10,Mc=10,Nc=`—`,Pc=.1,Fc={done:`analytics.stage_state_done`,current:`analytics.stage_state_current`,todo:`analytics.stage_state_todo`,off:`analytics.stage_state_off`},Ic={both:[`analytics.stage_data_sub`,`analytics.stage_data_wait`],heat:[`analytics.stage_data_sub_heat`,`analytics.stage_data_wait_heat`],cool:[`analytics.stage_data_sub_cool`,`analytics.stage_data_wait_cool`]},Lc=class extends w{constructor(...e){super(...e),this.data=null,this.language=`en`,this.controlMode=`rhc`,this.managed=!1,this.boostHours=null,this.canHeat=!0,this.canCool=!1}render(){let e=this.language,t=this.data?.model,n=!!t?.model,r=n?t?.confidence??0:0,i=n?t?.n_observations??t?.n_samples??0:0;return x`
      <rs-list-card .heading=${A(`analytics.model_status`,e)}>
        ${this._controlChip()}
        <div class="wrap">
          <div class="top">
            <div class="status">
              <div class="confidence">
                <span class="confidence-value">${N(Math.round(r*100))}</span>
                <span class="confidence-label"
                  >${A(`analytics.confidence`,e)}
                  <rs-info-icon
                    .text=${A(`analytics.info.confidence`,e,{threshold:this._delta(xt)})}
                  ></rs-info-icon
                ></span>
              </div>
              <div class="points">
                ${M(i)} ${A(`analytics.data_points`,e)}
                <rs-info-icon .text=${A(`analytics.info.data_points`,e)}></rs-info-icon>
              </div>
              ${n&&t?.last_update_at?x`<div class="updated">
                      ${A(`analytics.last_learned`,e,{time:jt(t.last_update_at)})}
                    </div>`:C}
              ${this.boostHours==null?C:x`<div class="boost">
                      <ha-icon icon="mdi:school-outline" aria-hidden="true"></ha-icon>
                      ${A(`learning.boost_active`,e,{time:Ot(this.boostHours*60,e)})}
                      <rs-info-icon .text=${A(`learning.boost_info`,e)}></rs-info-icon>
                    </div>`}
            </div>
            ${this._rhcRunning()?this._renderNow():this._renderStages()}
          </div>
          <div class="tiles">${this._tiles().map(e=>this._renderTile(e))}</div>
        </div>
      </rs-list-card>
    `}_controlChip(){let e=this.language;if(this.managed)return C;if(this.controlMode===`bangbang`)return x`<rs-hint-chip
        slot="header-extras"
        icon="mdi:power"
        .text=${A(`settings.control_mode_simple`,e)}
      ></rs-hint-chip>`;let t=this.data?.model?.rhc_active??!1;return x`<rs-hint-chip
      slot="header-extras"
      .variant=${t?`ok`:`default`}
      .icon=${t?`mdi:brain`:`mdi:school-outline`}
      .text=${A(t?`analytics.control_mode_rhc`:`analytics.control_mode_bangbang`,e)}
    ></rs-hint-chip>`}_stages(){let e=this.data?.model,t=!!e?.model&&!!e.rhc_active,n=e?.n_heating??0,r=e?.n_cooling??0,i=(e?.n_samples??0)-n-r,a=this.canHeat&&this.canCool,o=this.canCool&&!this.canHeat,s=a?Math.max(n,r):o?r:n,c=!!e?.model&&i>=60,l=t||c&&s>=20,u=Ic[a?`both`:o?`cool`:`heat`][!l&&c?1:0],d=e?.prediction_std_idle!=null&&e.prediction_std_idle<.5&&(n<20||e.prediction_std_heating==null||e.prediction_std_heating<.5),f=t||l&&d,p;return p=this.managed?{title:`analytics.stage_control`,sub:`analytics.stage_control_managed`,icon:`mdi:brain`,state:`off`}:this.controlMode===`bangbang`?{title:`analytics.stage_control`,sub:`analytics.stage_control_simple`,icon:`mdi:power`,state:`off`}:{title:`analytics.stage_control`,sub:`analytics.stage_control_sub`,icon:`mdi:brain`,state:f?`current`:`todo`,reached:t},[{title:`analytics.stage_data`,sub:u,icon:`mdi:database-outline`,state:l?`done`:`current`},{title:`analytics.stage_learn`,sub:this.canCool?this.canHeat?`analytics.stage_learn_sub`:`analytics.stage_learn_sub_cool`:`analytics.stage_learn_sub_heat`,icon:`mdi:school-outline`,state:f?`done`:l?`current`:`todo`},p]}_rhcRunning(){let e=this.data?.model;return!this.managed&&this.controlMode!==`bangbang`&&!!e?.model&&!!e.rhc_active}_latest(){let e=this.data?.detail??[];for(let t=e.length-1;t>=0;t--){let n=e[t];if(n.room_temp!=null&&n.outdoor_temp!=null)return{room:n.room_temp,outdoor:n.outdoor_temp}}return null}_nowFacts(){let e=this.data?.model,t=e?.model,n=this._latest();if(!e||!t||!n)return[];let r=this.language,i=P(this.hass),a=en(1,this.hass),o=t.U*(n.room-n.outdoor),s=e.solar_learned?e.solar_gain_now??0:0,c=e=>e>.05?A(`analytics.now_minutes`,r,{time:Ot(60*a/e,r)}):A(`analytics.now_not_enough`,r),l=[];if(this.canHeat&&(e.n_heating??0)>=Mc&&l.push({icon:`mdi:fire`,label:A(`analytics.now_heat`,r,{delta:`1 ${i}`}),value:c(t.Q_heat-o+s)}),this.canCool&&(e.n_cooling??0)>=Mc&&l.push({icon:`mdi:snowflake`,label:A(`analytics.now_cool`,r,{delta:`1 ${i}`}),value:c(t.Q_cool+o-s)}),t.U>0){let e=I(s-o,this.hass),t=e>=.05?`+`:e<=-.05?`−`:``;l.push({icon:`mdi:home-thermometer-outline`,label:A(this.canHeat?this.canCool?`analytics.now_drift`:`analytics.now_drift_heat`:`analytics.now_drift_cool`,r),value:`${t}${M(Math.abs(e),1)} ${i}/h`})}return l}_renderNow(){let e=this.language,t=this._latest(),n=this._nowFacts();return x`<div class="now">
      <div class="step current reached">
        <span class="dot" aria-hidden="true"><ha-icon icon="mdi:brain"></ha-icon></span>
        <div class="step-text">
          <span class="step-title"
            >${A(`analytics.now_title`,e)}
            ${n.length?x`<rs-info-icon .text=${A(`analytics.info.now`,e)}></rs-info-icon>`:C}</span
          >
          <small
            >${t&&n.length?A(`analytics.now_sub`,e,{room:`${on(t.room,this.hass,1,1)} ${P(this.hass)}`,outdoor:`${on(t.outdoor,this.hass,1,1)} ${P(this.hass)}`}):A(`analytics.stage_control_sub`,e)}</small
          >
        </div>
      </div>
      ${n.length?x`<dl class="facts">
              ${n.map(e=>x`<div class="fact">
                    <dt><ha-icon .icon=${e.icon} aria-hidden="true"></ha-icon>${e.label}</dt>
                    <dd>${e.value}</dd>
                  </div>`)}
            </dl>`:C}
    </div>`}_renderStages(){let e=this.language,t=this._stages();return x`<ol class="steps">
      ${t.map((t,n)=>x`<li
            class="step ${t.state} ${t.reached?`reached`:``}"
            aria-current=${t.state===`current`?`step`:`false`}
          >
            <span class="dot" aria-hidden="true">
              ${t.state===`done`?x`<ha-icon icon="mdi:check"></ha-icon>`:t.state===`current`?x`<ha-icon .icon=${t.icon}></ha-icon>`:t.state===`off`?x`<ha-icon icon="mdi:minus"></ha-icon>`:M(n+1)}
            </span>
            <div class="step-text">
              <span class="step-title">${A(t.title,e)}</span>
              <span class="sr-only">${A(Fc[t.state],e)}</span>
              <small>${A(t.sub,e)}</small>
            </div>
          </li>`)}
    </ol>`}_tiles(){let e=this.language,t=this.data?.model,n=t?.model,r=t?.n_heating??0,i=t?.n_cooling??0,a=new Set(t?.applicable_modes??[]),o=a.has(`heating`),s=a.has(`cooling`),c=r>=Mc,l=i>=Mc,u=(t?.n_samples??0)-r-i>=Mc,d=P(this.hass),f=(e,t)=>M(I(e,this.hass),t),p=e=>`${f(e,1)} ${d}/h`,m=[{id:`time_constant`,icon:`mdi:timer-sand`,value:u&&n&&n.U>0?kt(1/n.U,e):null},{id:`heat_loss`,icon:`mdi:home-thermometer-outline`,value:u&&n&&n.U>0?`${f(n.U*jc,2)} ${d}/h`:null,detail:A(`analytics.heat_loss_sub`,e,{delta:`${M(I(jc,this.hass))} ${d}`})}];o&&m.push({id:`heating_rate`,icon:`mdi:fire`,tone:`heat`,value:c&&n?p(n.Q_heat):null}),o&&c&&t?.afterglow_k!=null&&m.push({id:`afterglow`,icon:`mdi:radiator`,value:t.afterglow_learned?this._afterglowValue(t.afterglow_k):null,detail:t.afterglow_learned?A(`analytics.afterglow_sub`,e,{time:Ot(t.afterglow_minutes??0,e)}):A(`analytics.afterglow_unmeasured`,e)}),s&&m.push({id:`cooling_rate`,icon:`mdi:snowflake`,tone:`cool`,value:l&&n?p(n.Q_cool):null}),n&&t?.solar_learned&&n.Q_solar>.1&&m.push({id:`solar_gain`,icon:`mdi:white-balance-sunny`,value:p(n.Q_solar),detail:t?.solar_gain_now!=null&&t.solar_gain_today_max!=null?A(`analytics.solar_gain_sub`,e,{now:p(t.solar_gain_now),today:p(t.solar_gain_today_max)}):void 0}),n&&t?.has_occupancy_sensors&&m.push({id:`occupancy_gain`,icon:`mdi:account-group-outline`,value:t.occupancy_learned?p(n.Q_occupancy):null}),n&&t?.has_ancillary_sources&&m.push({id:`aux_gain`,icon:`mdi:heat-wave`,value:t.aux_learned?p(n.Q_aux??0):null,detail:t.aux&&t.aux.active===`src`?A(`analytics.aux_src_active`,e):void 0});let h=t?.backtest;return h&&(m.push(this._deviationTile(`deviation_idle`,`mdi:bullseye-arrow`,h.idle)),(o||s)&&m.push(this._deviationTile(o?s?`deviation_active`:`deviation_heat`:`deviation_cool`,`mdi:bullseye`,h.active))),m}_deviationTile(e,t,n){let r=this.language,i=P(this.hass),a=e=>M(I(e,this.hass),2),o;return n.mae==null?o=A(`analytics.deviation_collecting`,r):n.bias!=null&&Math.abs(n.bias)>=Math.max(Pc,n.mae/2)&&(o=A(n.bias<0?`analytics.deviation_warmer`:`analytics.deviation_cooler`,r,{delta:`${a(Math.abs(n.bias))} ${i}`})),{id:e,icon:t,value:n.mae==null?null:`±${a(n.mae)} ${i}`,detail:o,info:`analytics.info.deviation`}}_renderTile(e){let t=this.language;return x`<rs-stat-tile
      .icon=${e.icon}
      .tone=${e.tone??`default`}
      .label=${A(`analytics.${e.id}`,t)}
      .value=${e.value??Nc}
      ?pending=${e.value==null}
      .info=${A(e.info??`analytics.info.${e.id}`,t,{threshold:this._delta(xt)})}
    >
      ${e.detail?x`<span slot="info">${e.detail}</span>`:C}
    </rs-stat-tile>`}_delta(e){return`${M(I(e,this.hass),1)} ${P(this.hass)}`}_afterglowValue(e){let t=I(e,this.hass),n=P(this.hass);return t<.05?`< ${M(.1,1)} ${n}`:`+${M(t,1)} ${n}`}static{this.styles=[L,Tn,l`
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
    `]}};R([D({attribute:!1})],Lc.prototype,`hass`,void 0),R([D({attribute:!1})],Lc.prototype,`data`,void 0),R([D({type:String})],Lc.prototype,`language`,void 0),R([D({type:String})],Lc.prototype,`controlMode`,void 0),R([D({type:Boolean})],Lc.prototype,`managed`,void 0),R([D({attribute:!1})],Lc.prototype,`boostHours`,void 0),R([D({type:Boolean})],Lc.prototype,`canHeat`,void 0),R([D({type:Boolean})],Lc.prototype,`canCool`,void 0),Lc=R([E(`rs-analytics-model`)],Lc),T(),k(),z();function Rc(e){return{canHeat:e?.climate_mode!==`cool_only`,canCool:e?.climate_mode!==`heat_only`&&(e?.devices??[]).some(e=>e.type===`ac`),hasWindowSensor:(e?.window_sensors?.length??0)>0,followsPrice:!e?.is_outdoor&&((e?.price_shift??0)>0||!!e?.heat_source_price_aware)}}function zc(e){return e===`heat_only`?`heat`:e===`cool_only`?`cool`:`both`}var Bc=class extends w{constructor(...e){super(...e),this.rooms={},this.initialRoom=``,this.controlMode=`rhc`,this._selectedRoom=``,this._rangeStart=new Date(new Date().setHours(0,0,0,0)).getTime(),this._rangeEnd=Date.now(),this._data=null,this._chartAnchor=Date.now(),this._loading=!1,this._activeQuick=`24h`,this._dataRoom=``,this._pointsOf=null,this._pointsCache=[],this._fetchId=0,this._zoneApplied=!1}connectedCallback(){super.connectedCallback(),this._refreshInterval=setInterval(()=>this._silentRefresh(),6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0)}willUpdate(e){!this._zoneApplied&&this.hass&&this._activeQuick&&(this._zoneApplied=!0,this._applyQuickRange()),e.has(`initialRoom`)&&this.initialRoom&&(this._selectedRoom=this.initialRoom);let t=!1;if(e.has(`rooms`)&&!this._selectedRoom){let e=Object.keys(this.rooms);e.length>0&&(this._selectedRoom=e[0],t=!0,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:e[0]},bubbles:!0,composed:!0})))}(t||e.has(`_selectedRoom`)||e.has(`_rangeStart`)||e.has(`_rangeEnd`))&&this._selectedRoom&&this._fetchData()}render(){let e=this.hass.language,t=Rc(this.rooms[this._selectedRoom]);return x`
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
      ${this._selectedRoom?this._loading&&!this._data?x`<div class="loading">${A(`panel.loading`,e)}</div>`:x`
                ${this._renderSummary()}
                <rs-analytics-chart
                  .hass=${this.hass}
                  .data=${this._data}
                  .rangeStart=${this._rangeStart}
                  .rangeEnd=${this._rangeEnd}
                  .chartAnchor=${this._chartAnchor}
                  .language=${e}
                  .isOutdoor=${this.rooms[this._selectedRoom]?.is_outdoor??!1}
                  .targetBand=${zc(this.rooms[this._selectedRoom]?.climate_mode)}
                  .showPrice=${t.followsPrice}
                ></rs-analytics-chart>
                ${this.rooms[this._selectedRoom]?.is_outdoor?C:x`<rs-analytics-rhythm
                        .hass=${this.hass}
                        .rhythm=${this._data?.rhythm??null}
                        .rangeStart=${this._rangeStart}
                        .rangeEnd=${this._rangeEnd}
                        .language=${e}
                        .canHeat=${t.canHeat}
                        .canCool=${t.canCool}
                        .hasWindowSensor=${t.hasWindowSensor}
                        .bandSides=${zc(this.rooms[this._selectedRoom]?.climate_mode)}
                        @day-selected=${this._onDaySelected}
                      ></rs-analytics-rhythm>`}
                ${this.rooms[this._selectedRoom]?.is_outdoor?C:x` <rs-analytics-model
                        .hass=${this.hass}
                        .data=${this._data}
                        .language=${e}
                        .controlMode=${this.controlMode}
                        .managed=${!this.rooms[this._selectedRoom]?.temperature_sensor}
                        .canHeat=${t.canHeat}
                        .canCool=${t.canCool}
                        .boostHours=${wn(this.rooms[this._selectedRoom]?.live?.boost_applied_at,this.rooms[this._selectedRoom]?.live?.n_observations)}
                      ></rs-analytics-model>`}
              `:x`
              <div class="no-data">
                <ha-icon
                  icon="mdi:chart-line"
                  style="--mdc-icon-size: 48px; opacity: 0.4"
                ></ha-icon>
                <p>${A(`analytics.select_room`,e)}</p>
              </div>
            `}
    `}_renderSummary(){let e=this.rooms[this._selectedRoom];if(!e||e.is_outdoor)return C;let t=Rc(e);return x`<rs-analytics-summary
      .hass=${this.hass}
      .stats=${this._data?.stats??null}
      .points=${this._points()}
      .rangeStart=${this._rangeStart}
      .rangeEnd=${this._rangeEnd}
      .bandSides=${zc(e.climate_mode)}
      .canHeat=${t.canHeat}
      .canCool=${t.canCool}
      .hasWindowSensor=${t.hasWindowSensor}
      .showPrice=${t.followsPrice}
      .language=${this.hass.language}
    ></rs-analytics-summary>`}_points(){let e=this._data;return e?(this._pointsOf!==e&&(this._pointsOf=e,this._pointsCache=[...e.history,...e.detail]),this._pointsCache):[]}_onRoomSelected(e){let t=e.detail.areaId;t&&t!==this._selectedRoom&&(this._selectedRoom=t,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0})))}_onRangeChanged(e){let{activeQuick:t,rangeStart:n,rangeEnd:r,chartAnchor:i}=e.detail;this._activeQuick=t,this._rangeStart=n,this._rangeEnd=r,this._chartAnchor=i}_applyQuickRange(){let e=this._activeQuick?cs[this._activeQuick]:void 0;if(!e)return;let{start:t,end:n}=ns(e,Zo(this.hass));this._rangeStart=t,this._rangeEnd=n}async _onDaySelected(e){let t=Date.now(),n=Zo(this.hass),r=ts(e.detail,n),i=e.detail===es(t,n);this._activeQuick=i?`24h`:null,this._rangeStart=r;let a=ts(es(r+1296e5,n),n)-1e3;this._rangeEnd=i?t:a,this._chartAnchor=this._rangeEnd,await this.updateComplete;let o=!matchMedia(`(prefers-reduced-motion: reduce)`).matches;this.renderRoot.querySelector(`rs-analytics-chart`)?.scrollIntoView({block:`nearest`,behavior:o?`smooth`:`auto`})}_buildWsParams(){return{type:`thermalaccountant/analytics/get`,area_id:this._selectedRoom,start_ts:this._rangeStart/1e3,end_ts:this._rangeEnd/1e3}}async _fetchData(){if(!this._selectedRoom)return;let e=++this._fetchId;this._loading=!0,this._dataRoom!==this._selectedRoom&&(this._data=null),this._dataRoom=this._selectedRoom,this._chartAnchor=this._rangeEnd;try{let t=await this.hass.callWS(this._buildWsParams());e===this._fetchId&&(this._data=t)}catch(t){console.debug(`[ThermalAccountant] fetchData:`,t),e===this._fetchId&&(this._data=null)}finally{e===this._fetchId&&(this._loading=!1)}}async _silentRefresh(){if(!this._selectedRoom||this._loading)return;if(this._activeQuick){this._applyQuickRange();return}let e=this._fetchId,t=this._selectedRoom;try{let n=await this.hass.callWS(this._buildWsParams());if(e!==this._fetchId||t!==this._selectedRoom)return;this._data=n,this._chartAnchor=Date.now()}catch(e){console.debug(`[ThermalAccountant] silentRefresh:`,e)}}static{this.styles=l`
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
  `}};R([D({attribute:!1})],Bc.prototype,`hass`,void 0),R([D({type:Object})],Bc.prototype,`rooms`,void 0),R([D()],Bc.prototype,`initialRoom`,void 0),R([D()],Bc.prototype,`controlMode`,void 0),R([O()],Bc.prototype,`_selectedRoom`,void 0),R([O()],Bc.prototype,`_rangeStart`,void 0),R([O()],Bc.prototype,`_rangeEnd`,void 0),R([O()],Bc.prototype,`_data`,void 0),R([O()],Bc.prototype,`_chartAnchor`,void 0),R([O()],Bc.prototype,`_loading`,void 0),R([O()],Bc.prototype,`_activeQuick`,void 0),Bc=R([E(`rs-analytics`)],Bc),T(),k(),z();var Vc=[{id:`mode`,icon:`mdi:power`,label:`activity.kind.mode`},{id:`target`,icon:`mdi:home-thermometer-outline`,label:`activity.kind.target`},{id:`setpoint`,icon:`mdi:thermostat`,label:`activity.kind.setpoint`},{id:`reason`,icon:`mdi:information-outline`,label:`activity.kind.reason`},{id:`window`,icon:`mdi:window-open-variant`,label:`activity.kind.window`},{id:`rhc`,icon:`mdi:brain`,label:`activity.kind.rhc`},{id:`compressor`,icon:`mdi:heat-pump-outline`,label:`activity.kind.compressor`},{id:`coil_dry`,icon:`mdi:air-filter`,label:`activity.kind.coil_dry`},{id:`price`,icon:`mdi:cash-clock`,label:`activity.kind.price`},{id:`presence`,icon:`mdi:home-account`,label:`activity.kind.presence`},{id:`override`,icon:`mdi:hand-back-right`,label:`activity.kind.override`},{id:`mold`,icon:`mdi:water-alert`,label:`activity.kind.mold`}],Hc=new Map(Vc.map(e=>[e.id,e])),Uc=class extends w{constructor(...e){super(...e),this.rooms={},this.enabled=!1,this.initialRoom=``,this._selectedRoom=``,this._kind=``,this._events=null,this._loading=!1,this._fetchId=0}connectedCallback(){super.connectedCallback(),this._refreshInterval=setInterval(()=>void this._fetch(),6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0)}willUpdate(e){e.has(`initialRoom`)&&(this._selectedRoom=this.initialRoom),(e.has(`hass`)||e.has(`_selectedRoom`)||e.has(`_kind`)||e.has(`enabled`))&&(this.enabled?(e.has(`enabled`)&&(this._events=null),this.hass&&this._fetch()):(this._events=null,this._loading=!1))}render(){let e=this.hass.language;return this.enabled?x`
      <div class="filters">
        <rs-chip-group
          scrollable
          .label=${A(`activity.rooms_label`,e)}
          .chips=${this._roomChips()}
          @chip-clicked=${this._onRoomChip}
        ></rs-chip-group>
        <rs-chip-group
          scrollable
          .label=${A(`activity.kinds_label`,e)}
          .chips=${this._kindChips(e)}
          @chip-clicked=${e=>this._kind=e.detail}
        ></rs-chip-group>
      </div>
      ${this._renderList(e)}
    `:x`
        <div class="state">
          <ha-icon icon="mdi:history" aria-hidden="true"></ha-icon>
          <p>${A(`activity.disabled`,e)}</p>
        </div>
      `}_renderList(e){return this._loading&&!this._events?x`<div class="state"><p>${A(`panel.loading`,e)}</p></div>`:!this._events||this._events.length===0?x`
        <div class="state">
          <ha-icon icon="mdi:clipboard-text-clock-outline" aria-hidden="true"></ha-icon>
          <p>${A(`activity.empty`,e)}</p>
        </div>
      `:x` <ha-card> ${this._events.map(t=>this._renderEvent(t,e))} </ha-card> `}_renderEvent(e,t){let n=Hc.get(e.kind),r=[];if(this._selectedRoom||r.push(this._roomName(e.area_id)),e.kind===`target`){let n=String(e.data?.reason??``);n===`schedule`?r.push(A(`activity.reason.schedule`,t)):n in Is&&r.push(A(Is[n],t))}if(e.kind===`override`&&typeof e.data?.until==`number`){let n=At(e.data.until,t);n&&r.push(n)}return this._kind===``&&r.unshift(n?A(n.label,t):e.kind),x`
      <rs-list-row
        plain-icon
        .icon=${n?.icon??`mdi:information-outline`}
        .heading=${e.message}
        .secondary=${r.join(` · `)}
        .value=${jt(e.ts)}
      ></rs-list-row>
    `}_roomName(e){return this.rooms[e]?.display_name||this.hass?.areas?.[e]?.name||e}_roomChips(){return[{id:``,label:A(`activity.all_rooms`,this.hass.language),active:this._selectedRoom===``},...Object.entries(this.rooms).map(([e,t])=>({id:e,label:t.display_name||this.hass?.areas?.[e]?.name||e,icon:this.hass?.areas?.[e]?.icon||`mdi:texture-box`,active:e===this._selectedRoom}))]}_kindChips(e){return[{id:``,label:A(`activity.all_kinds`,e),active:this._kind===``},...Vc.map(t=>({id:t.id,label:A(t.label,e),icon:t.icon,active:t.id===this._kind}))]}_onRoomChip(e){let t=e.detail;t!==this._selectedRoom&&(this._selectedRoom=t,this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:t},bubbles:!0,composed:!0})))}async _fetch(){if(!this.hass||!this.enabled)return;let e=++this._fetchId;this._events||(this._loading=!0);try{let t={type:`thermalaccountant/activity/get`};this._selectedRoom&&(t.area_id=this._selectedRoom),this._kind&&(t.kind=this._kind);let n=await this.hass.callWS(t);if(e!==this._fetchId)return;this._events=n.enabled?n.events:[]}catch(t){console.debug(`[ThermalAccountant] activity fetch:`,t),e===this._fetchId&&!this._events&&(this._events=[])}finally{e===this._fetchId&&(this._loading=!1)}}static{this.styles=[L,l`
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
    `]}};R([D({attribute:!1})],Uc.prototype,`hass`,void 0),R([D({type:Object})],Uc.prototype,`rooms`,void 0),R([D({type:Boolean})],Uc.prototype,`enabled`,void 0),R([D()],Uc.prototype,`initialRoom`,void 0),R([O()],Uc.prototype,`_selectedRoom`,void 0),R([O()],Uc.prototype,`_kind`,void 0),R([O()],Uc.prototype,`_events`,void 0),R([O()],Uc.prototype,`_loading`,void 0),Uc=R([E(`rs-activity`)],Uc);var Wc=`custom`,Gc=[{id:`hollow_core_wood`,label:`Hollow-core wood`,r_value:.15},{id:`solid_core_wood`,label:`Solid-core wood`,r_value:.25},{id:`panel_wood`,label:`Panel wood`,r_value:.3},{id:`insulated_steel`,label:`Insulated steel`,r_value:.5},{id:`fiberglass`,label:`Fiberglass`,r_value:.55},{id:`solid_exterior_wood`,label:`Solid exterior wood`,r_value:.35},{id:`patio_sliding_single`,label:`Sliding patio door, single glazing`,r_value:.2},{id:`patio_sliding_double`,label:`Sliding patio door, double glazing`,r_value:.45},{id:`patio_hinged_glass`,label:`Hinged patio glass door`,r_value:.45},{id:`french_glass`,label:`French glass door`,r_value:.45},{id:`double_patio`,label:`Double patio door, 2x 2-pane doors stacked`,r_value:.45,panel_layout:`2x2_stacked`,note:`Two 2-pane doors stacked one over the other.`},{id:Wc,label:`Custom`,r_value:.35}],Kc=[{id:`2x4_fiberglass`,label:`2x4 wood frame, fiberglass`,r_value:2.1},{id:`2x4_mineral_wool`,label:`2x4 wood frame, mineral wool`,r_value:2.1},{id:`2x6_fiberglass`,label:`2x6 wood frame, fiberglass`,r_value:3.3},{id:`2x6_spray_foam`,label:`2x6 wood frame, spray foam`,r_value:4.2},{id:`2x6_mineral_wool`,label:`2x6 wood frame, mineral wool`,r_value:3.5},{id:`double_stud`,label:`Double-stud wall`,r_value:5.3},{id:`brick_masonry`,label:`Brick or masonry`,r_value:.5},{id:`insulated_concrete`,label:`Insulated concrete`,r_value:1.4},{id:`log_wall`,label:`Log wall`,r_value:.7},{id:Wc,label:`Custom`,r_value:2}],qc=`Includes gas-filled windows that have leaked.`,Jc=[{id:`single_pane`,label:`Single pane`,r_value:.17},{id:`double_air`,label:`Double pane, air or leaked gas`,r_value:.35,note:qc},{id:`double_argon`,label:`Double pane, argon`,r_value:.45},{id:`double_krypton`,label:`Double pane, krypton`,r_value:.5},{id:`triple_air`,label:`Triple pane, air or leaked gas`,r_value:.6,note:qc},{id:`triple_argon`,label:`Triple pane, argon`,r_value:.78},{id:`triple_krypton`,label:`Triple pane, krypton`,r_value:.9},{id:Wc,label:`Custom`,r_value:.35}];function Yc(e){return e===`door`?Gc:e===`wall`?Kc:e===`window`?Jc:null}function Xc(e,t){return t?Yc(e)?.find(e=>e.id===t)??null:null}var Zc={dark:{canvas:`#0f172a`,gridMinor:`#42566e`,gridMajor:`#7b93ad`,inkDark:`#0b1118`,inkLight:`#f8fafc`,accent:`#38bdf8`,error:`#ff5c75`,edgeOpening:`#f8fafc`,edgeExternal:`#e4e4e7`,edgeWindow:`#a1a1aa`,edgeDoor:`#d4d4d8`,heat:`#ff9a5c`,cool:`#5cc8ff`,placement:`#64b5f6`,link:`#ff9a5c`},light:{canvas:`#f8fafc`,gridMinor:`#94a3b8`,gridMajor:`#475569`,inkDark:`#0b1118`,inkLight:`#f8fafc`,accent:`#0369a1`,error:`#dc2626`,edgeOpening:`#0f172a`,edgeExternal:`#1e293b`,edgeWindow:`#475569`,edgeDoor:`#334155`,heat:`#c2410c`,cool:`#0369a1`,placement:`#2563eb`,link:`#c2410c`}},Qc={dark:[`#4c8dff`,`#ff8a4c`,`#4cd0ff`,`#b44cff`,`#ff4c6d`,`#3fce97`,`#ffd24c`,`#4cffb0`],light:[`#2563eb`,`#ea580c`,`#0891b2`,`#7c3aed`,`#dc2626`,`#059669`,`#b45309`,`#0d9488`]};function $c(e){let t=e.trim(),n=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(n){let e=n[1];return e.length===3?[parseInt(e[0]+e[0],16),parseInt(e[1]+e[1],16),parseInt(e[2]+e[2],16)]:[parseInt(e.slice(0,2),16),parseInt(e.slice(2,4),16),parseInt(e.slice(4,6),16)]}let r=/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i.exec(t);return r?[Number(r[1]),Number(r[2]),Number(r[3])]:null}function el(e){let[t,n,r]=e.map(e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4});return .2126*t+.7152*n+.0722*r}function tl(e,t){let n=$c(e),r=$c(t);if(!n||!r)return 1;let i=el(n),a=el(r),[o,s]=i>a?[i,a]:[a,i];return(o+.05)/(s+.05)}function nl(e){let{inkDark:t,inkLight:n}=Zc.dark,r=tl(e,t);return tl(e,n)>=r?{ink:n,halo:t}:{ink:t,halo:n}}var rl={"1ft":.3048,"0.5m":.5},il={opening:35,door:45};function al(e,t){let n=il[e];return n===void 0?0:n*t}var ol=.12,sl={wall:2,window:.35,door:.7,opening:2};function cl(e,t,n){let r=t-n;return e*r*Math.sqrt(Math.abs(r)/5)}function ll(e){let t=Math.abs(e);return t>=1e3?`${M(t/1e3,1,1)} kW`:`${M(t,0,+(t<10))} W`}function ul(e,t,n,r){let i=e.width_m??t,a=e.depth_m??t,o=e.kind===`opening`?e.height_m??Math.min(n,r):e.height_m??Math.min(2.03,n,r);return{width_m:i,height_m:o,depth_m:a,flow_area_m2:i*o,plan_area_m2:i*a}}function dl(e){return e.connection_id||e.id}function fl(e){let t=new Map;for(let n of e){let e=dl(n),r=t.get(e);r?r.push(n):t.set(e,[n])}return t}function pl(e,t,n){let r=e[0],i=r.width_m??t*e.length,a=r.kind===`opening`||r.kind===`wall`?r.height_m??n:r.kind===`door`?r.height_m??Math.min(2.03,n):r.height_m??Math.min(1.2,n),o={width_m:i,height_m:a,flow_area_m2:i*a,r_value:r.r_value??sl[r.kind]};return r.kind===`window`&&(o.sill_m=r.sill_m??Math.min(.9,Math.max(0,n-a))),o}function ml(e){return{x:e.reduce((e,t)=>e+(t.x1+t.x2)/2,0)/e.length,y:e.reduce((e,t)=>e+(t.y1+t.y2)/2,0)/e.length}}function hl(e){if(!e.length)return null;let t=new Map,n=(e,t)=>`${e},${t}`,r=(e,r)=>{let i=n(e,r);return t.has(i)||t.set(i,{point:[e,r],neighbors:new Set}),i};for(let n of e){let e=r(n.x1,n.y1),i=r(n.x2,n.y2);if(e===i)return null;t.get(e).neighbors.add(i),t.get(i).neighbors.add(e)}if([...t.values()].some(e=>e.neighbors.size>2))return null;let i=[...t.entries()].filter(([,e])=>e.neighbors.size===1),a=i.length?i[0][0]:t.keys().next().value;if(!a)return null;let o=a,s=new Set,c=[],l=null;for(;o&&!s.has(o);){s.add(o);let e=t.get(o);c.push(e.point);let n=[...e.neighbors].find(e=>e!==l)??null;l=o,o=n??``}return s.size===t.size?c:null}function gl(e){let t=hl(e);return!t||t.length<2?null:t.map(([e,t],n)=>`${n===0?`M`:`L`}${e} ${t}`).join(` `)}function _l(e){return JSON.parse(JSON.stringify(e))}function vl(e,t){let n=``;do n=`${e}_${Math.random().toString(36).slice(2,10)}`;while(t.has(n));return n}var yl=(e,t)=>`${e},${t}`;function bl(e){return e.x1>e.x2||e.x1===e.x2&&e.y1>e.y2?{x1:e.x2,y1:e.y2,x2:e.x1,y2:e.y1}:e}function xl(e){let t=bl(e);return`${t.x1},${t.y1},${t.x2},${t.y2}`}function Sl(e,t){let n=bl(e),r=bl(t),i=e=>e.y1===e.y2,a=(e,t,n)=>{let r=[];for(let i=t;i<=n;i++)r.push(bl({x1:i,y1:e,x2:i+1,y2:e}));return r},o=(e,t,n)=>{let r=[];for(let i=t;i<=n;i++)r.push(bl({x1:e,y1:i,x2:e,y2:i+1}));return r},s=i(n),c=i(r);if(s&&c)return n.y1===r.y1?a(n.y1,Math.min(n.x1,r.x1),Math.max(n.x1,r.x1)):null;if(!s&&!c)return n.x1===r.x1?o(n.x1,Math.min(n.y1,r.y1),Math.max(n.y1,r.y1)):null;let l=s?n:r,u=s?r:n,d=Math.min(u.x1,l.x1),f=Math.max(u.x1,l.x1+1)-1,p=Math.min(l.y1,u.y1),m=Math.max(l.y1,u.y1+1)-1;return[...a(l.y1,d,f),...o(u.x1,p,m)]}function Cl(e){let t=bl(e);return t.y1===t.y2?[[t.x1,t.y1-1],[t.x1,t.y1]]:[[t.x1-1,t.y1],[t.x1,t.y1]]}function wl(e){let t=new Map;for(let n of e.areas)for(let[e,r]of n.cells)t.set(yl(e,r),n.area_id);return t}function Tl(e,t,n){return e.areas.find(e=>e.cells.some(([e,r])=>e===t&&r===n))}function El(e,t){let n=wl(e),[[r,i],[a,o]]=Cl(t),s=t=>e.areas.find(e=>e.area_id===t)??null;return[s(n.get(yl(r,i))),s(n.get(yl(a,o)))]}function Dl(e,t){if(Math.abs(t.x1-t.x2)+Math.abs(t.y1-t.y2)!==1)return!1;let[n,r]=El(e,t);return!(n===null&&r===null||n!==null&&r!==null&&n.area_id===r.area_id)}function Ol(e,t){return[bl({x1:e,y1:t,x2:e+1,y2:t}),bl({x1:e+1,y1:t,x2:e+1,y2:t+1}),bl({x1:e,y1:t+1,x2:e+1,y2:t+1}),bl({x1:e,y1:t,x2:e,y2:t+1})]}function kl(e,t){let n=Math.floor(e),r=Math.floor(t),i={left:e-n,right:n+1-e,top:t-r,bottom:r+1-t};return i.top<=i.bottom&&i.top<=i.left&&i.top<=i.right?{x1:n,y1:r,x2:n+1,y2:r}:i.bottom<=i.left&&i.bottom<=i.right?{x1:n,y1:r+1,x2:n+1,y2:r+1}:i.left<=i.right?{x1:n,y1:r,x2:n,y2:r+1}:{x1:n+1,y1:r,x2:n+1,y2:r+1}}function Al(e,t,n){return Object.values(e??{}).filter(e=>!n.has(e.area_id)&&(!t||e.floor_id===t)).sort((e,t)=>e.name.localeCompare(t.name))}function jl(e){let t=-1/0,n=-1/0,r=1/0,i=1/0,a=!1;for(let o of e?.areas??[])for(let[e,s]of o.cells)a=!0,r=Math.min(r,e),i=Math.min(i,s),t=Math.max(t,e),n=Math.max(n,s);return a?{x:r,y:i,w:t-r+1,h:n-i+1}:{x:-1,y:-1,w:12,h:9}}function Ml(e,t){let n=e.floors.find(e=>e.id===t);if(!n)return e;n.areas=n.areas.filter(e=>e.cells.length>0);let r=wl(n);return n.placements=n.placements.filter(e=>r.get(yl(e.x,e.y))===e.area_id),n.edges=n.edges.filter(e=>Dl(n,e)),e.links=e.links.filter(t=>{let n=t=>{let n=e.floors.find(e=>e.id===t.floor_id);return n!==void 0&&wl(n).get(yl(t.x,t.y))===t.area_id};return n(t.from)&&n(t.to)}),e}function Nl(e,t,n,r,i){let a=_l(e),o=a.floors.find(e=>e.id===t),s=o?.areas.find(e=>e.area_id===n);return!o||!s||wl(o).has(yl(r,i))?e:(s.cells=[...s.cells,[r,i]].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),a)}var Pl=1e5;function Fl(e,t,n,r,i){let a=e.floors.find(e=>e.id===t);if(!a||!a.areas.some(e=>e.area_id===n))return{ok:!1,reason:`occupied`};let o=wl(a);if(o.has(yl(r,i)))return{ok:!1,reason:`occupied`};let s=1/0,c=1/0,l=-1/0,u=-1/0;for(let e of a.areas)for(let[t,n]of e.cells)s=Math.min(s,t),c=Math.min(c,n),l=Math.max(l,t),u=Math.max(u,n);if(!Number.isFinite(s)||r<s||r>l||i<c||i>u)return{ok:!1,reason:`open`};let d=new Set([yl(r,i)]),f=[[r,i]],p=[];for(let e=0;e<f.length;e++){let[t,n]=f[e];if(t<s||t>l||n<c||n>u)return{ok:!1,reason:`open`};if(p.push([t,n]),p.length>Pl)return{ok:!1,reason:`too_large`};for(let[e,r]of[[t+1,n],[t-1,n],[t,n+1],[t,n-1]]){let t=yl(e,r);d.has(t)||o.has(t)||(d.add(t),f.push([e,r]))}}let m=_l(e),h=m.floors.find(e=>e.id===t).areas.find(e=>e.area_id===n);return h.cells=[...h.cells,...p].sort((e,t)=>e[0]-t[0]||e[1]-t[1]),{ok:!0,map:m,count:p.length}}function Il(e){let t={},n=!1;for(let r of e.floors){let e=1/0,i=1/0;for(let t of r.areas)for(let[n,r]of t.cells)e=Math.min(e,n),i=Math.min(i,r);let a=Number.isFinite(e)&&e<0?-e:0,o=Number.isFinite(i)&&i<0?-i:0;t[r.id]={dx:a,dy:o},(a||o)&&(n=!0)}if(!n)return{map:e,shifted:!1,offsets:t};let r=_l(e);for(let e of r.floors){let{dx:n,dy:r}=t[e.id];if(n||r){for(let t of e.areas)t.cells=t.cells.map(([e,t])=>[e+n,t+r]);for(let t of e.edges)t.x1+=n,t.y1+=r,t.x2+=n,t.y2+=r;for(let t of e.placements)t.x+=n,t.y+=r}}for(let e of r.links){let n=t[e.from.floor_id],r=t[e.to.floor_id];n&&(e.from.x+=n.dx,e.from.y+=n.dy),r&&(e.to.x+=r.dx,e.to.y+=r.dy)}return{map:r,shifted:!0,offsets:t}}function Ll(e,t,n,r){let i=_l(e),a=i.floors.find(e=>e.id===t);if(!a)return e;for(let e of a.areas)e.cells=e.cells.filter(([e,t])=>e!==n||t!==r);return Ml(i,t)}function Rl(e,t,n){if(!Dl(e,t))return!1;if(n!==`wall`)return!0;let[r,i]=El(e,t);return r===null||i===null}function zl(e,t,n,r,i){let a=_l(e),o=a.floors.find(e=>e.id===t);if(!o||!Rl(o,n,r))return{map:e,edgeId:null};let s=xl(n),c=o.edges.filter(e=>xl(e)===s);if(c.length>=2||c.length===1&&c[0].kind===`wall`==(r===`wall`))return{map:e,edgeId:null};let l=vl(`e`,new Set(a.floors.flatMap(e=>e.edges.map(e=>e.id)))),u=bl(n);return o.edges.push({id:l,...u,kind:r,...i?{connection_id:i}:{}}),{map:a,edgeId:l}}function Bl(e,t,n){let r=wl(e),i=0,a=0;for(let[e,o]of t.cells)for(let s of Ol(e,o)){let[[e,o],[c,l]]=Cl(s),u=r.get(yl(e,o))===t.area_id?r.get(yl(c,l)):r.get(yl(e,o));i+=n,u===void 0&&(a+=n)}let o=t.cells.length*n*n;return{floor_area_m2:o,volume_m3:o*t.height_m,perimeter_m:i,exterior_perimeter_m:a}}T(),k(),z();var Q=class extends w{constructor(...e){super(...e),this.rooms={},this.outdoorTemp=null,this.boundaryFlow={},this._map=null,this._derived=null,this._orphans=null,this._loading=!0,this._error=``,this._conflict=!1,this._dirty=!1,this._floorId=``,this._tool=`select`,this._overlay=!0,this._targetAreaId=``,this._sel=null,this._edgeKind=`opening`,this._linkKind=`opening`,this._linkFrom=null,this._edgeAnchors=[],this._placementKind=`entity`,this._pendingEntity=``,this._pendingLabel=``,this._pendingIcon=``,this._pendingColor=`#ffd24c`,this._planTheme=null,this._newAreaName=``,this._newAreaHeightM=2.5,this._existingAreaId=``,this._view={x:-1,y:-1,w:14,h:10},this._hover=null,this._preview=null,this._previewTile=null,this._confirm=null,this._busy=!1,this._confirmAction=null,this._drag=null,this._lastGrid=null,this._recentPaint=null,this._downClient=null,this._roseDragging=!1,this._fitPending=!1,this._loadStarted=!1,this._onKeyDown=e=>{if(this._tool!==`edge`||!this._edgeAnchors.length)return;let t=e.target;(!t||t.tagName!==`INPUT`&&t.tagName!==`SELECT`&&t.tagName!==`TEXTAREA`&&!t.isContentEditable)&&(e.key===`Enter`?(e.preventDefault(),this._finishEdgeRun()):e.key===`Escape`&&(e.preventDefault(),this._edgeAnchors=[],this._error=``))}}static{this.styles=[L,En,l`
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
      .plan-wrap {
        position: relative;
      }
      .wind-rose {
        position: absolute;
        right: 12px;
        bottom: 12px;
        width: 88px;
        height: 88px;
        cursor: grab;
        touch-action: none;
        color-scheme: dark;
        forced-color-adjust: none;
      }
      .wind-rose:active {
        cursor: grabbing;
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
    `]}connectedCallback(){super.connectedCallback(),window.addEventListener(`keydown`,this._onKeyDown),this.hass&&!this._loadStarted&&(this._loadStarted=!0,this._load())}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`keydown`,this._onKeyDown)}willUpdate(e){e.has(`hass`)&&this.hass&&!this._loadStarted&&(this._loadStarted=!0,this._load())}updated(){this._fitPending&&(this._fitPending=!1,this._fitView())}async _load(){if(this.hass){this._loading=!0;try{let e=await this.hass.callWS({type:`thermalaccountant/map/get`});this._applyResponse(e),this._fitPending=!0}catch(e){this._error=V(e,A(`error.unknown`,this.hass.language),this.hass.language)}finally{this._loading=!1}}}_applyResponse(e){this._map=e.map,this._derived=e.derived,this._orphans=e.orphans,this._dirty=!1,this._conflict=!1,this._error=``,this._map.floors.some(e=>e.id===this._floorId)||(this._floorId=this._map.floors[0]?.id??``);let t=this._selResolved();this._sel&&!t&&(this._sel=null),this._targetAreaId&&!this._floor()?.areas.some(e=>e.area_id===this._targetAreaId)&&(this._targetAreaId=this._floor()?.areas[0]?.area_id??``)}_floor(){return this._map?.floors.find(e=>e.id===this._floorId)}get _tileM(){return this._map?rl[this._map.tile]:.5}get _imperial(){return this._map?.tile===`1ft`}get _unitSuffix(){return this._imperial?`ft`:`m`}_lenDisplay(e){return e==null?null:this._imperial?e/.3048:e}_lenFromDisplay(e){return this._imperial?e*.3048:e}get _lenStep(){return this._imperial?.5:.1}_fmtM2(e){return`${M(e,1,1)} m²`}_fmtM(e){return`${M(this._imperial?e/.3048:e,1,1)} ${this._unitSuffix}`}_setMap(e){this._map=e,this._dirty=!0,this._conflict=!1}_mutate(e){let t=_l(this._map);return e(t),t}_selResolved(){if(!this._sel||!this._map)return null;let e=this._sel;return e.type===`area`?this._map.floors.some(t=>t.areas.some(t=>t.area_id===e.areaId))?e:null:e.type===`edge`?this._map.floors.some(t=>t.edges.some(t=>t.id===e.edgeId))?e:null:e.type===`placement`?this._map.floors.some(t=>t.placements.some(t=>t.id===e.placementId))?e:null:this._map.links.some(t=>t.id===e.linkId)?e:null}_selectedArea(){let e=this._selResolved();if(e?.type===`area`)for(let t of this._map.floors){let n=t.areas.find(t=>t.area_id===e.areaId);if(n)return{floor:t,area:n}}}_selectedEdge(){let e=this._selResolved();if(e?.type===`edge`)for(let t of this._map.floors){let n=t.edges.find(t=>t.id===e.edgeId);if(n)return{floor:t,edge:n}}}_selectedPlacement(){let e=this._selResolved();if(e?.type===`placement`)for(let t of this._map.floors){let n=t.placements.find(t=>t.id===e.placementId);if(n)return{floor:t,placement:n}}}_selectedLink(){let e=this._selResolved();return e?.type===`link`?this._map.links.find(t=>t.id===e.linkId):void 0}_areaName(e){for(let t of this._map?.floors??[]){let n=t.areas.find(t=>t.area_id===e);if(n)return n.name}return this.hass?.areas?.[e]?.name??e}_tempOf(e){let t=this.rooms?.[e]?.live?.current_temp;return typeof t==`number`?t:null}_capacityOf(e){let t=this.rooms?.[e]?.c_ref_wh_per_k;return typeof t==`number`&&t>0?t:200}_rateCPerH(e,t){return Math.abs(e)/this._capacityOf(t)}_targetOf(e){let t=this.rooms?.[e]?.live,n=t?.target_temp??t?.heat_target??t?.cool_target;return typeof n==`number`?n:null}_doorOpen(e,t,n){if(e!==`door`)return!0;if(t){let e=this.hass?.states?.[t]?.state;if(e===`on`||e===`open`)return!0;if(e===`off`||e===`closed`)return!1}return n===`open`}_doorFactor(e,t,n){return e===`door`?this._doorOpen(e,t,n)?1:ol:1}_boundaryState(e,t,n){return e===`door`&&!this._doorOpen(e,t,n)?`closed`:`open`}_pairScaleWk(e,t,n,r){if(this._dirty||!this._map||!this.boundaryFlow)return null;let i=this.boundaryFlow,a=i[`${e}|${t}|${n}|${r}`]??i[`${t}|${e}|${n}|${r}`]??i[`${e}|${t}`]??i[`${t}|${e}`];if(!a||!(a.g_wk>0))return null;let o=(n,r)=>n===e&&r===t||n===t&&r===e,s=0;for(let e of this._map.floors)for(let t of fl(e.edges).values()){let i=t[0];if(i.kind!==n||this._boundaryState(i.kind,i.sensor_entity)!==r)continue;let[a,c]=El(e,i);if(!a||!c||!o(a.area_id,c.area_id))continue;let l=pl(t,this._tileM,Math.min(a.height_m,c.height_m));s+=al(n,l.flow_area_m2)*this._doorFactor(i.kind,i.sensor_entity)}for(let e of this._map.links){if(e.kind!==n||this._boundaryState(e.kind,e.sensor_entity,e.default_state)!==r||!o(e.from.area_id,e.to.area_id))continue;let t=this._map.floors.find(t=>t.id===e.from.floor_id)?.areas.find(t=>t.area_id===e.from.area_id),i=this._map.floors.find(t=>t.id===e.to.floor_id)?.areas.find(t=>t.area_id===e.to.area_id);if(!t||!i)continue;let a=ul(e,this._tileM,t.height_m,i.height_m);s+=al(n,a.flow_area_m2)*this._doorFactor(e.kind,e.sensor_entity,e.default_state)}return s>0?a.g_wk/s:null}_connectionEdges(e,t){let n=dl(t);return e.edges.filter(e=>dl(e)===n)}_selectedConnectionEdges(){let e=this._selectedEdge();if(e)return this._connectionEdges(e.floor,e.edge)}_heatForEdges(e,t){if(!t.length)return null;let n=t[0],[r,i]=El(e,n);if(!r||!i||n.kind===`window`)return null;let a=this._tempOf(r.area_id),o=this._tempOf(i.area_id);if(a===null||o===null)return null;let s=pl(t,this._tileM,Math.min(r.height_m,i.height_m)),c=al(n.kind,s.flow_area_m2)*this._doorFactor(n.kind,n.sensor_entity),l=this._pairScaleWk(r.area_id,i.area_id,n.kind,this._boundaryState(n.kind,n.sensor_entity));return l!==null&&(c*=l),{watts:cl(c,a,o),from:r,to:i}}_exteriorRunInfo(e){let t=new Map,n=[];for(let[t,r]of fl(e.edges)){let i=r[0],[a,o]=El(e,i);if(a===null==(o===null))continue;let s=a??o,c=pl(r,this._tileM,s.height_m);c.r_value>0&&n.push({cid:t,owner:s.area_id,kind:i.kind,segments:new Set(r.map(e=>xl(e))),grossArea:c.flow_area_m2,rValue:c.r_value,weight:0})}for(let e of n){let t=e.grossArea;if(e.kind===`wall`)for(let r of n){if(r.owner!==e.owner||r.kind===`wall`)continue;let n=[...r.segments].filter(t=>e.segments.has(t)).length;n>0&&(t-=r.grossArea*(n/r.segments.size))}e.weight=Math.max(0,t)/e.rValue}let r=n.filter(e=>e.weight>0),i=new Map;for(let e of r)i.set(e.owner,(i.get(e.owner)??0)+e.weight);for(let e of r){let n=i.get(e.owner)??0,r=n>0?e.weight/n:0,a=this.rooms?.[e.owner]?.live?.external_alpha,o=this._capacityOf(e.owner),s=this._tempOf(e.owner),c=typeof a==`number`&&a>0?a*o:null,l=c!==null&&s!==null&&this.outdoorTemp!==null?c*r*(s-this.outdoorTemp):null;t.set(e.cid,{owner:e.owner,share:r,weight:e.weight,watts:l,rate:l===null?null:l/o})}return t}_connectionContactLines(e){let t=new Map;for(let[n,r]of fl(e.edges)){let e=r[0].kind===`wall`?`wall`:`open`;for(let i of r)for(let[r,a,o,s]of[[i.x1,i.y1,i.x2,i.y2],[i.x2,i.y2,i.x1,i.y1]]){let i=`${r},${a}`;t.has(i)||t.set(i,{x:r,y:a,items:[]}),t.get(i).items.push({cid:n,dx:o-r,dy:s-a,cls:e})}}let n=[];for(let e of t.values())for(let t of[`wall`,`open`]){let r=e.items.filter(e=>e.cls===t);if(new Set(r.map(e=>e.cid)).size<2||!r.length)continue;let i=r[0],a=-i.dy,o=i.dx,s=.42;n.push({x1:e.x-a*s,y1:e.y-o*s,x2:e.x+a*s,y2:e.y+o*s})}return n}_linkHeat(e){let t=this._map?.floors.find(t=>t.id===e.from.floor_id)?.areas.find(t=>t.area_id===e.from.area_id),n=this._map?.floors.find(t=>t.id===e.to.floor_id)?.areas.find(t=>t.area_id===e.to.area_id);if(!t||!n)return null;let r=this._tempOf(t.area_id),i=this._tempOf(n.area_id);if(r===null||i===null)return null;let a=ul(e,this._tileM,t.height_m,n.height_m),o=al(e.kind,a.flow_area_m2)*this._doorFactor(e.kind,e.sensor_entity,e.default_state),s=this._pairScaleWk(t.area_id,n.area_id,e.kind,this._boundaryState(e.kind,e.sensor_entity,e.default_state));return s!==null&&(o*=s),{watts:cl(o,r,i),fromName:t.name,toName:n.name}}async _saveMap(e){let t=this.hass.language;if(e.floors.flatMap(e=>e.areas).find(e=>e.cells.length===0))return this._error=A(`map.error.empty_area`,t),!1;this._busy=!0,B(this,`saving`);let n=this._map?Il(this._map):null,r=Il(e);try{let e=await this.hass.callWS({type:`thermalaccountant/map/save`,expected_revision:this._map.revision,map:r.map});this._applyResponse(e);let i=n?.offsets[this._floorId];return i&&(i.dx||i.dy)&&(this._view={...this._view,x:this._view.x+i.dx,y:this._view.y+i.dy}),B(this,`saved`),Qi(this,A(`map.saved`,t),t),!0}catch(e){return B(this,`error`),e?.code===`revision_conflict`&&(this._conflict=!0),this._error=V(e,A(`error.unknown`,t),t),!1}finally{this._busy=!1}}async _onModeChanged(e){if(this._map&&e!==this._map.tile)try{this._preview=await this.hass.callWS({type:`thermalaccountant/map/mode_preview`,tile:e,map:Il(this._map).map}),this._previewTile=e}catch(e){this._error=V(e,A(`error.unknown`,this.hass.language),this.hass.language)}}async _confirmModeSwitch(){let e=this._preview,t=this._previewTile;if(this._preview=null,this._previewTile=null,!e||!t||!this._map)return;let n=this.hass.language;if(this._dirty)await this._saveMap(e.map)&&(Qi(this,A(`map.mode.switched`,n),n),this._fitPending=!0);else{this._busy=!0,B(this,`saving`);try{let e=await this.hass.callWS({type:`thermalaccountant/map/mode_switch`,tile:t,expected_revision:this._map.revision});this._applyResponse(e),B(this,`saved`),Qi(this,A(`map.mode.switched`,n),n),this._fitPending=!0}catch(e){B(this,`error`),e?.code===`revision_conflict`&&(this._conflict=!0),this._error=V(e,A(`error.unknown`,n),n)}finally{this._busy=!1}}}_addFloor(){if(!this._map)return;let e=vl(`floor`,new Set(this._map.floors.map(e=>e.id))),t=this._map.floors.length?Math.max(...this._map.floors.map(e=>e.level))+1:0,n=A(`map.floor.new_name`,this.hass.language,{n:this._map.floors.length+1});this._setMap(this._mutate(r=>{r.floors.push({id:e,name:n,level:t,areas:[],edges:[],placements:[]})})),this._floorId=e,this._sel=null,this._targetAreaId=``,this._edgeAnchors=[],this._fitPending=!0}_deleteFloor(e){let t=this.hass.language;this._confirm={heading:A(`map.floor.delete`,t),message:A(`map.floor.delete_message`,t),label:A(`map.floor.delete`,t)},this._confirmAction=()=>{this._setMap(this._mutate(t=>{t.floors=t.floors.filter(t=>t.id!==e),t.links=t.links.filter(t=>t.from.floor_id!==e&&t.to.floor_id!==e)})),this._sel=null,this._linkFrom=null,this._floorId=this._map?.floors[0]?.id??``,this._targetAreaId=this._floor()?.areas[0]?.area_id??``,this._fitPending=!0}}_theme(){if(this._planTheme)return this._planTheme;try{let e=localStorage.getItem(`thermalaccountant.planTheme`);if(e===`dark`||e===`light`)return e}catch{}return this.hass?.themes?.darkMode===!1?`light`:`dark`}_palette(){return Zc[this._theme()]}_planStyle(){let e=this._palette();return[`--plan-canvas:${e.canvas}`,`--plan-grid-minor:${e.gridMinor}`,`--plan-grid-major:${e.gridMajor}`,`--plan-ink-light:${e.inkLight}`,`--plan-accent:${e.accent}`].join(`;`)}_togglePlanTheme(){let e=this._theme()===`dark`?`light`:`dark`;this._planTheme=e;try{localStorage.setItem(`thermalaccountant.planTheme`,e)}catch{}}_paletteColor(){let e=this._map?.floors.reduce((e,t)=>e+t.areas.length,0)??0,t=Qc[this._theme()];return t[e%t.length]}_addAreaEntry(e,t){let n=this._floor();n&&this._map&&(this._map.floors.some(t=>t.areas.some(t=>t.area_id===e))||(this._setMap(this._mutate(r=>{r.floors.find(e=>e.id===n.id).areas.push({area_id:e,name:t,color:this._paletteColor(),height_m:this._newAreaHeightM,cells:[]})})),this._targetAreaId=e,this._sel={type:`area`,areaId:e},this._tool=`paint`))}async _createAreaFromName(){let e=this._newAreaName.trim();if(!e||!this.hass)return;let t=this.hass.language,n=this._floor()?.ha_floor_id;try{let t=Object.values(this.hass.areas??{}).find(t=>t.name.toLocaleLowerCase()===e.toLocaleLowerCase()&&(!n||t.floor_id===n)),r=t?.area_id??``,i=t?.name??e;if(!r){let t=await this.hass.callWS({type:`config/area_registry/create`,name:e,...n?{floor_id:n}:{}});r=t.area_id,i=t.name||e}if(!r)return;this.rooms?.[r]||(await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:r}),this.dispatchEvent(new CustomEvent(`room-created`,{bubbles:!0,composed:!0}))),this._error=``,this._addAreaEntry(r,i),this._newAreaName=``}catch(e){this._error=V(e,A(`error.unknown`,t),t)}}_deleteSelectedArea(){let e=this._selectedArea();if(!e)return;let t=this.hass.language;this._confirm={heading:A(`map.area.delete`,t),message:A(`map.area.delete_message`,t),label:A(`map.area.delete`,t)},this._confirmAction=()=>{let{floor:t,area:n}=e;this._setMap(this._mutate(e=>{let r=e.floors.find(e=>e.id===t.id);r.areas=r.areas.filter(e=>e.area_id!==n.area_id),r.placements=r.placements.filter(e=>e.area_id!==n.area_id),Ml(e,t.id)})),this._targetAreaId===n.area_id&&(this._targetAreaId=this._floor()?.areas[0]?.area_id??``),this._sel=null}}_toGrid(e){let t=this.renderRoot.querySelector(`svg.plan`);if(!t)return null;let n=t.getScreenCTM();if(!n)return null;let r=new DOMPoint(e.clientX,e.clientY).matrixTransform(n.inverse());return{x:r.x,y:r.y}}_fitView(){let e=this._floor(),t=this.renderRoot.querySelector(`svg.plan`),n=t&&t.clientWidth>0?t.clientHeight/t.clientWidth:.7,r=jl(e),i=1.5,a=Math.max(r.w+i*2,6),o=a*n;o<r.h+i*2&&(o=r.h+i*2,a=o/n),this._view={x:r.x+r.w/2-a/2,y:r.y+r.h/2-o/2,w:a,h:o}}_zoom(e,t){let n=this._view,r=Math.min(600,Math.max(1.5,n.w*e)),i=r*(n.h/n.w),a=t??{x:n.x+n.w/2,y:n.y+n.h/2},o=(a.x-n.x)/n.w,s=(a.y-n.y)/n.h;this._view={x:a.x-o*r,y:a.y-s*i,w:r,h:i}}_onWheel(e){e.preventDefault();let t=this._toGrid(e);this._zoom(e.deltaY>0?1.15:1/1.15,t??void 0)}_cellsBetween(e,t){let n=Math.max(1,Math.ceil(Math.max(Math.abs(t.x-e.x),Math.abs(t.y-e.y))*2)),r=[];for(let i=1;i<=n;i++)r.push({x:Math.floor(e.x+(t.x-e.x)*i/n),y:Math.floor(e.y+(t.y-e.y)*i/n)});return r}_applyPaint(e){if(!this._targetAreaId)return;let t=Nl(this._map,this._floorId,this._targetAreaId,e.x,e.y);t!==this._map&&this._setMap(t)}_applyErase(e){let t=Ll(this._map,this._floorId,e.x,e.y);t!==this._map&&(this._setMap(t),this._floor()?.areas.some(e=>e.area_id===this._targetAreaId)||(this._targetAreaId=this._floor()?.areas[0]?.area_id??``))}_applyEdgeBorder(e,t){let n=this._floor();if(!n)return;if(t){let t=xl(e),r=n.edges.filter(e=>xl(e)===t),i=r.find(e=>e.kind!==`wall`)??r[0];if(!i)return;let a=dl(i);this._setMap(this._mutate(e=>{let t=e.floors.find(e=>e.id===n.id);t.edges=t.edges.filter(e=>dl(e)!==a)})),this._sel?.type===`edge`&&this._sel.edgeId===i.id&&(this._sel=null);return}let{map:r,edgeId:i}=zl(this._map,n.id,e,this._edgeKind);i&&(this._setMap(r),this._sel={type:`edge`,edgeId:i})}_edgePairKey(e,t){let[n,r]=El(e,t);return[n?.area_id??``,r?.area_id??``].sort().join(`|`)}_edgePathSegments(e,t){if(t.length<2)return{segments:[],error:`path`};let n=[],r=new Set,i=null;for(let a=1;a<t.length;a++){let o=Sl(t[a-1],t[a]);if(!o)return{segments:[],error:`path`};for(let t of o){if(!Rl(e,t,this._edgeKind))continue;let a=xl(t);if(r.has(a))continue;let o=this._edgePairKey(e,t);if(i===null)i=o;else if(i!==o)return{segments:[],error:`pair`};r.add(a),n.push(t)}}return{segments:n,error:n.length?null:`path`}}_edgeClick(e){let t=this._floor();if(!t)return;let n=bl(e);if(!Rl(t,n,this._edgeKind))return;let r=this._edgeAnchors[this._edgeAnchors.length-1];r?xl(r)!==xl(n)&&(this._edgeAnchors=[...this._edgeAnchors,n]):(this._edgeAnchors=[n],this._sel=null,this._error=``)}_finishEdgeRun(){let e=this._floor();if(!e||this._edgeAnchors.length<2){this._edgeAnchors=[];return}let t=this._edgePathSegments(e,this._edgeAnchors);this._edgeAnchors=[],t.segments.length?(this._error=``,this._applyEdgeSpan(t.segments)):this._error=A(t.error===`pair`?`map.edge.same_pair`:`map.edge.path_error`,this.hass.language)}_applyEdgeSpan(e){let t=this._floor();if(!t||!e.length)return;let n=e.filter(e=>Rl(t,e,this._edgeKind));if(!n.length)return;e=n;let r=new Set;for(let e of this._map.floors)for(let t of e.edges)r.add(t.id),r.add(dl(t));let i=vl(`c`,r),a=this._map,o=null;for(let n of e){let e=zl(a,t.id,n,this._edgeKind,i);e.edgeId&&(a=e.map,o=e.edgeId)}o&&(this._setMap(a),this._sel={type:`edge`,edgeId:o})}_placeAt(e){let t=this._floor(),n=this.hass.language,r=t?Tl(t,e.x,e.y):void 0;if(!t||!r){this._error=A(`map.link.cell_error`,n);return}if(this._error=``,this._placementKind===`entity`){if(!this._pendingEntity){this._error=A(`map.placement.pick_entity_hint`,n);return}let i=vl(`p`,new Set(this._map.floors.flatMap(e=>e.placements.map(e=>e.id)))),a=this._pendingEntity;this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).placements.push({id:i,area_id:r.area_id,x:e.x,y:e.y,kind:`entity`,entity_id:a})})),this._sel={type:`placement`,placementId:i};return}let i=this._pendingLabel.trim();if(!i){this._error=A(`map.placement.label_required`,n);return}let a=vl(`p`,new Set(this._map.floors.flatMap(e=>e.placements.map(e=>e.id)))),o=this._pendingIcon.trim(),s=this._pendingColor;this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).placements.push({id:a,area_id:r.area_id,x:e.x,y:e.y,kind:`object`,label:i,...o?{icon:o}:{},color:s})})),this._sel={type:`placement`,placementId:a}}_linkAt(e){let t=this._floor(),n=this.hass.language,r=t?Tl(t,e.x,e.y):void 0;if(!t||!r){this._error=A(`map.link.cell_error`,n);return}this._error=``;let i={floor_id:t.id,area_id:r.area_id,x:e.x,y:e.y};if(!this._linkFrom){this._linkFrom=i;return}if(this._linkFrom.floor_id===t.id){Qi(this,A(`map.link.same_floor_error`,n),n);return}let a=vl(`l`,new Set(this._map.links.map(e=>e.id))),o=this._linkFrom,s=this._linkKind;this._setMap(this._mutate(e=>{e.links.push({id:a,kind:s,from:o,to:i})})),this._linkFrom=null,this._sel={type:`link`,linkId:a}}_selectAt(e){let t=this._floor();if(!t)return;let n=Math.floor(e.x),r=Math.floor(e.y),i=t.placements.find(e=>e.x===n&&e.y===r);if(i){this._sel={type:`placement`,placementId:i.id};return}let a=this._map.links.find(e=>e.from.floor_id===t.id&&e.from.x===n&&e.from.y===r||e.to.floor_id===t.id&&e.to.x===n&&e.to.y===r);if(a){this._sel={type:`link`,linkId:a.id};return}let o=xl(kl(e.x,e.y)),s=t.edges.filter(e=>xl(e)===o),c=s.find(e=>e.kind!==`wall`)??s[0];if(c){this._sel={type:`edge`,edgeId:c.id};return}let l=Tl(t,n,r);l?(this._sel={type:`area`,areaId:l.area_id},this._targetAreaId=l.area_id):this._sel=null}_onPointerDown(e){if(!this._map||!this._floor())return;this._tool!==`edge`&&(this._edgeAnchors=[]),this._tool!==`paint`&&(this._recentPaint=null);let t=this._toGrid(e);if(!t)return;let n=e.currentTarget;try{n.setPointerCapture(e.pointerId)}catch{}this._lastGrid=t,this._downClient={x:e.clientX,y:e.clientY};let r={x:Math.floor(t.x),y:Math.floor(t.y)};if(e.button===1||this._tool===`select`)this._drag=this._tool===`select`?`select`:`pan`;else switch(this._tool){case`paint`:{let e=this._map;Tl(this._floor(),r.x,r.y)||(this._recentPaint={x:r.x,y:r.y,at:Date.now(),before:e,dirty:this._dirty}),this._drag=`paint`,this._applyPaint(r);break}case`erase`:this._drag=`erase`,this._applyErase(r);break;case`edge`:this._edgeClick(kl(t.x,t.y));break;case`edgeErase`:this._drag=`edgeErase`,this._applyEdgeBorder(bl(kl(t.x,t.y)),!0);break;case`place`:this._placeAt(r);break;case`link`:this._linkAt(r)}}_onPointerMove(e){let t=this._toGrid(e);if(!t)return;let n=Math.floor(t.x),r=Math.floor(t.y);if(this._hover&&this._hover.x===n&&this._hover.y===r||(this._hover={x:n,y:r}),this._drag&&this._lastGrid){if(this._drag===`pan`||this._drag===`select`){if(this._drag===`pan`||this._downClientMoved(e)){let e=this._view;this._view={...e,x:e.x-(t.x-this._lastGrid.x),y:e.y-(t.y-this._lastGrid.y)}}}else if(this._drag===`paint`||this._drag===`erase`)for(let e of this._cellsBetween(this._lastGrid,t))this._drag===`paint`?this._applyPaint(e):this._applyErase(e);else{let e=this._drag===`edgeErase`;for(let n of this._cellsBetween(this._lastGrid,t))this._applyEdgeBorder(bl(kl(n.x+.5,n.y+.5)),e);this._applyEdgeBorder(bl(kl(t.x,t.y)),e)}this._lastGrid=t}}_northAngle(){return((this._map?.north_angle_deg??0)%360+360)%360}_roseAngleAt(e){let t=e.currentTarget.getBoundingClientRect(),n=t.left+t.width/2,r=t.top+t.height/2,i=Math.atan2(e.clientX-n,-(e.clientY-r))*180/Math.PI;return Math.round((i+360)%360*10)/10}_onRoseDown(e){e.preventDefault(),e.stopPropagation();let t=e.currentTarget;try{t.setPointerCapture(e.pointerId)}catch{}this._roseDragging=!0,this._setNorth(this._roseAngleAt(e))}_onRoseMove(e){this._roseDragging&&(e.preventDefault(),e.stopPropagation(),this._setNorth(this._roseAngleAt(e)))}_onRoseUp(e){this._roseDragging&&=(e.preventDefault(),e.stopPropagation(),!1)}_setNorth(e){if(!this._map)return;let t=Math.round(e*10)/10;Math.abs(this._northAngle()-t)<.05||this._setMap(this._mutate(e=>{e.north_angle_deg=t}))}_renderWindRose(e){if(!this._map)return C;let t=this._palette(),n=this._northAngle(),r=this._theme()===`dark`?t.inkLight:t.inkDark,i=(e,t)=>{let n=e*Math.PI/180;return[Math.sin(n)*t,-Math.cos(n)*t]},[a,o]=i(n,33),[s,c]=i(n+90,33),[l,u]=i(n+180,33),[d,f]=i(n+270,33);return x`<svg
      class="wind-rose"
      style=${this._planStyle()}
      viewBox="-50 -50 100 100"
      role="img"
      aria-label=${A(`map.north_rose`,e)}
      @pointerdown=${this._onRoseDown}
      @pointermove=${this._onRoseMove}
      @pointerup=${this._onRoseUp}
      @pointercancel=${this._onRoseUp}
    >
      <circle
        cx="0"
        cy="0"
        r="44"
        fill=${t.canvas}
        fill-opacity="0.85"
        stroke=${t.gridMajor}
        stroke-width="2"
      ></circle>
      <g transform="rotate(${n})">
        <line x1="0" y1="-36" x2="0" y2="36" stroke=${t.gridMajor} stroke-width="1.5"></line>
        <line x1="-36" y1="0" x2="36" y2="0" stroke=${t.gridMajor} stroke-width="1.2"></line>
        <polygon points="0,-36 7,-10 -7,-10" fill=${t.accent}></polygon>
        <polygon points="0,36 6,12 -6,12" fill=${t.gridMajor}></polygon>
      </g>
      ${[[`N`,a,o],[`E`,s,c],[`S`,l,u],[`W`,d,f]].map(([e,n,i])=>S`<text
          x=${n}
          y=${i}
          fill=${r}
          stroke=${t.canvas}
          stroke-width="3"
          paint-order="stroke"
          font-size="12"
          font-weight="700"
          text-anchor="middle"
          dominant-baseline="central"
        >
          ${e}
        </text>`)}
    </svg>`}_onDoubleClick(e){if(this._tool===`edge`){this._finishEdgeRun();return}if(this._tool!==`paint`)return;let t=this._toGrid(e);t&&this._fillAt({x:Math.floor(t.x),y:Math.floor(t.y)})}_fillAt(e){if(!this._map||!this._floor())return;let t=this.hass.language;if(!this._targetAreaId){this._error=A(`map.fill.no_target`,t);return}let n=this._recentPaint,r=n&&n.x===e.x&&n.y===e.y&&Date.now()-n.at<1e3?n:null,i=r?r.before:this._map,a=Fl(i,this._floorId,this._targetAreaId,e.x,e.y);a.ok?(this._recentPaint=null,this._error=``,this._setMap(a.map),this._sel={type:`area`,areaId:this._targetAreaId}):(r&&(this._map=i,this._dirty=r.dirty,this._recentPaint=null),this._error=A(a.reason===`occupied`?`map.fill.occupied`:`map.fill.open`,t))}_downClientMoved(e){return this._downClient?Math.hypot(e.clientX-this._downClient.x,e.clientY-this._downClient.y)>4:!1}_onPointerUp(e){let t=this._drag===`select`,n=this._downClientMoved(e);if(this._drag=null,this._downClient=null,this._lastGrid=null,t&&!n){let t=this._toGrid(e);t&&this._selectAt(t)}}_patchArea(e,t){this._setMap(this._mutate(n=>{for(let r of n.floors){let n=r.areas.find(t=>t.area_id===e);n&&Object.assign(n,t)}}))}_patchEdge(e,t){this._setMap(this._mutate(n=>{for(let r of n.floors){let n=r.edges.find(t=>t.id===e);if(!n)continue;let i=dl(n);for(let e of r.edges)if(dl(e)===i){Object.assign(e,t);for(let n of Object.keys(t))t[n]===void 0&&delete e[n];e.kind!==`window`&&delete e.sill_m}break}}))}_patchLink(e,t){this._setMap(this._mutate(n=>{let r=n.links.find(t=>t.id===e);if(r){Object.assign(r,t);for(let e of Object.keys(t))t[e]===void 0&&delete r[e]}}))}_deleteEdge(e){this._setMap(this._mutate(t=>{for(let n of t.floors){let t=n.edges.find(t=>t.id===e);if(!t)continue;let r=dl(t);n.edges=n.edges.filter(e=>dl(e)!==r)}})),this._sel=null}_deletePlacement(e){this._setMap(this._mutate(t=>{for(let n of t.floors)n.placements=n.placements.filter(t=>t.id!==e)})),this._sel=null}_deleteLink(e){let t=this.hass.language;this._confirm={heading:A(`map.link.delete`,t),message:A(`map.link.delete_message`,t),label:A(`map.link.delete`,t)},this._confirmAction=()=>{this._setMap(this._mutate(t=>{t.links=t.links.filter(t=>t.id!==e)})),this._sel=null}}_askConfirm(){let e=this._confirmAction;this._confirm=null,this._confirmAction=null,e?.()}_toolOptions(e){return[{value:`select`,label:A(`map.tool.select`,e),icon:`mdi:cursor-default`},{value:`paint`,label:A(`map.tool.paint`,e),icon:`mdi:brush`},{value:`erase`,label:A(`map.tool.erase`,e),icon:`mdi:eraser`},{value:`edge`,label:A(`map.tool.edge`,e),icon:`mdi:transit-connection-horizontal`},{value:`edgeErase`,label:A(`map.tool.edge_erase`,e),icon:`mdi:link-off`},{value:`place`,label:A(`map.tool.place`,e),icon:`mdi:plus-circle-outline`},{value:`link`,label:A(`map.tool.link`,e),icon:`mdi:stairs`}]}_edgeStroke(e,t){let n=this._palette();if(e.kind===`window`)return n.edgeWindow;if(e.kind===`door`)return n.edgeDoor;let[r,i]=El(t,e);return r&&i?n.edgeOpening:n.edgeExternal}_edgeRect(e,t=0){let n=1/3+t;return e.y1===e.y2?{x:e.x1,y:e.y1-n,width:e.x2-e.x1,height:n*2}:{x:e.x1-n,y:e.y1,width:n*2,height:e.y2-e.y1}}_areaOutlinePath(e){let t=new Set(e.map(([e,t])=>`${e},${t}`)),n=[];for(let[r,i]of e)t.has(`${r},${i-1}`)||n.push(`M${r} ${i}H${r+1}`),t.has(`${r},${i+1}`)||n.push(`M${r} ${i+1}H${r+1}`),t.has(`${r-1},${i}`)||n.push(`M${r} ${i}V${i+1}`),t.has(`${r+1},${i}`)||n.push(`M${r+1} ${i}V${i+1}`);return n.join(` `)}_renderPlan(e){let t=this._floor(),n=this._view,r=this._palette(),i=this._planStyle();if(!t)return x`<div class="plan-empty" style=${i}>
        <p>${A(`map.area.none_on_floor`,e)}</p>
        <ha-button @click=${this._addFloor}>${A(`map.floor.add`,e)}</ha-button>
      </div>`;let a=new Map;for(let e of t.areas){let t=this._tempOf(e.area_id);t!==null&&a.set(e.area_id,t)}let o=new Set((this._orphans?.areas??[]).map(e=>e.area_id)),s=new Set((this._orphans?.placements??[]).map(e=>e.id)),c=new Set((this._orphans?.sensors??[]).map(e=>e.id)),l=this._selResolved(),u=l?.type===`edge`?t.edges.find(e=>e.id===l.edgeId):void 0,d=u?dl(u):null,f=this._exteriorRunInfo(t),p=new Map;for(let[e,n]of fl(t.edges))p.set(e,{edges:n,heat:this._heatForEdges(t,n),ext:f.get(e)});let m=[...p.entries()].sort((e,t)=>Number(e[1].edges[0].kind!==`wall`)-Number(t[1].edges[0].kind!==`wall`)),h=Math.floor(n.x),g=Math.ceil(n.x+n.w),_=Math.floor(n.y),ee=Math.ceil(n.y+n.h),v=Math.max(.16,n.w/55),te=Math.max(.14,v*.78),y=[];if(g-h<=220&&ee-_<=220){let e=g-h>90||ee-_>90;for(let t=h;t<=g;t++)e&&t%5!=0||y.push(S`<line
            x1=${t}
            y1=${_}
            x2=${t}
            y2=${ee}
            class="grid-line ${t%5==0?`major`:``}"
          ></line>`);for(let t=_;t<=ee;t++)e&&t%5!=0||y.push(S`<line
            x1=${h}
            y1=${t}
            x2=${g}
            y2=${t}
            class="grid-line ${t%5==0?`major`:``}"
          ></line>`)}let ne=(this._tool===`edge`||this._tool===`edgeErase`)&&this._hover?bl(kl(this._hover.x+.5,this._hover.y+.5)):null,re=this._tool===`edge`?[...this._edgeAnchors,...ne&&Rl(t,ne,this._edgeKind)&&!this._edgeAnchors.some(e=>xl(e)===xl(ne))?[ne]:[]]:[],ie=gl(this._tool===`edge`&&re.length>=2?this._edgePathSegments(t,re).segments:[]);return x`
      <svg
        class="plan"
        style=${i}
        viewBox="${n.x} ${n.y} ${n.w} ${n.h}"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label=${A(`map.tool.select`,e)}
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
        ${y}
        ${t.areas.flatMap(e=>e.cells.map(([t,n])=>{let r=`${e.area_id}:${t},${n}`;return S`<rect
              data-cell=${r}
              x=${t}
              y=${n}
              width="1"
              height="1"
              fill=${e.color}
              stroke="none"
              shape-rendering="crispEdges"
            ></rect>`}))}
        ${t.areas.map(e=>{if(!e.cells.length)return C;let{ink:t}=nl(e.color),n=o.has(e.area_id),i=l?.type===`area`&&l.areaId===e.area_id,a=this._areaOutlinePath(e.cells);return S`${i?S`<path
                    class="area-outline"
                    d=${a}
                    stroke=${r.inkDark}
                    stroke-width="5"
                  ></path>`:C}<path
              class="area-outline ${i?`selected`:``}"
              d=${a}
              stroke=${n?r.error:i?r.accent:t}
              stroke-width=${i?`2.5`:`1.5`}
              stroke-dasharray=${n?`6 4`:C}
            ></path>`})}
        ${t.areas.map(e=>{if(!e.cells.length)return C;let{ink:t,halo:n}=nl(e.color),r=a.get(e.area_id),i=this._targetOf(e.area_id),o=this._overlay&&(r!==void 0||i!==null)?[r===void 0?null:`${M(r,1,1)} °C`,i===null?null:`(${M(i,1,1)} °C)`].filter(e=>e!==null).join(` `):``,s=e.cells.reduce((e,t)=>e+t[0],0)/e.cells.length+.5,c=e.cells.reduce((e,t)=>e+t[1],0)/e.cells.length+.5,l=v*.72,u=o?c-v*.42:c,d=c+v*.6;return S`<text
              class="area-label"
              x=${s}
              y=${u}
              text-anchor="middle"
              dominant-baseline="central"
              fill=${t}
              stroke=${n}
              stroke-width=${v*.16}
              font-size=${v}
              >${e.name}</text
            >${o?S`<text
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
                  >`:C}`})}
        ${this._hover&&this._tool!==`edge`&&this._tool!==`edgeErase`?S`<rect
                x=${this._hover.x}
                y=${this._hover.y}
                width="1"
                height="1"
                fill="none"
                stroke=${r.accent}
                stroke-width="1.5"
                vector-effect="non-scaling-stroke"
              ></rect>`:C}
        ${this._tool===`edge`?this._edgeAnchors.map(e=>{let t=this._edgeRect(e);return S`<rect
                  x=${t.x}
                  y=${t.y}
                  width=${t.width}
                  height=${t.height}
                  fill=${r.accent}
                  fill-opacity="0.45"
                  stroke=${r.accent}
                  stroke-width="2"
                  vector-effect="non-scaling-stroke"
                ></rect>`}):C}
        ${ie?S`<path
                d=${ie}
                fill="none"
                stroke=${r.accent}
                stroke-opacity="0.22"
                stroke-width=${2/3+.12}
                stroke-linejoin="round"
                stroke-linecap="butt"
              ></path>`:C}
        ${ne&&(this._tool===`edge`?Rl(t,ne,this._edgeKind):Dl(t,ne))?(()=>{let e=this._edgeRect(ne);return S`<rect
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
                ></rect>`})():C}
        ${m.map(([n,i])=>{let a=i.edges,o=a[0],s=gl(a)??a.map(e=>gl([e])).filter(e=>e!==null).join(` `);if(!s)return C;let l=d===n,u=a.some(e=>c.has(e.id)),[f,p]=El(t,o),m=a[Math.floor(a.length/2)]??o,h=ml(a),g=m.y1===m.y2,_=o.kind===`wall`?-1:1,ee=g?h.x:h.x+.45*_,v=g?h.y-.36*_:h.y,y=i.heat,ne=i.ext,re=C;if(this._overlay&&!u){let[n]=El(t,a[0]);if(y&&Math.abs(y.watts)>=.5){let e=n?.area_id===y.from.area_id,t=y.watts>0?e:!e,i=Math.min(1,Math.log10(Math.abs(y.watts)+1)/3),a=this._rateCPerH(y.watts,y.from.area_id),o=this._rateCPerH(y.watts,y.to.area_id),c=Math.abs(a-o)<.005?`${M(a,2,2)} °C/h`:`${M(a,2,2)}/${M(o,2,2)} °C/h`;re=S`<path
                  class="flow-line ${t?``:`flow-rev`}"
                  d=${s}
                  fill="none"
                  stroke=${r.heat}
                  stroke-opacity=${.45+.55*i}
                  stroke-width=${.07+.09*i}
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  style="animation-duration:${(1.5-.9*i).toFixed(2)}s"
                ></path
                ><text
                  class="flow-label"
                  x=${ee}
                  y=${v}
                  text-anchor="middle"
                  dominant-baseline="central"
                  fill=${r.inkLight}
                  stroke=${r.inkDark}
                  stroke-width=${te*.18}
                  font-size=${te}
                  >${ll(y.watts)} (${c})</text
                >`}else if(f&&p&&o.kind!==`window`)re=S`<text
                class="flow-label"
                x=${ee}
                y=${v}
                text-anchor="middle"
                dominant-baseline="central"
                fill=${r.inkLight}
                stroke=${r.inkDark}
                stroke-width=${te*.18}
                font-size=${te}
                >${A(`map.edge.no_temp`,e)}</text
              >`;else if(f===null!=(p===null)){let t=f??p,i=this._tempOf(t.area_id),a=this.outdoorTemp,s=C;if(i!==null&&a!==null&&Math.abs(i-a)>=.5){let e=o.y1===o.y2,c=n?.area_id===t.area_id,l=e?0:c?-1:1,u=e?c?-1:1:0,d=i>a,f=Math.min(1,Math.abs(i-a)/12);s=S`<line
                  class="flow-tick ${d?``:`flow-rev`}"
                  x1=${h.x}
                  y1=${h.y}
                  x2=${h.x+l*.5}
                  y2=${h.y+u*.5}
                  stroke=${d?r.heat:r.cool}
                  stroke-opacity=${.45+.55*f}
                  stroke-width="0.08"
                  stroke-linecap="round"
                  style="animation-duration:${(1.4-.8*f).toFixed(2)}s"
                ></line>`}let c=``;if(ne){let t=M(ne.share*100,0,0);c=ne.watts!==null&&ne.rate!==null?`${ll(ne.watts)} (${M(Math.abs(ne.rate),2,2)} °C/h · ${t}%)`:A(`map.edge.external_share`,e,{share:t})}re=S`${s}${c?S`<text
                      class="flow-label"
                      x=${ee}
                      y=${v}
                      text-anchor="middle"
                      dominant-baseline="central"
                      fill=${r.inkLight}
                      stroke=${r.inkDark}
                      stroke-width=${te*.18}
                      font-size=${te}
                      >${c}</text
                    >`:C}`}}return S`${l?S`<path
                    d=${s}
                    fill="none"
                    stroke=${r.accent}
                    stroke-width=${.9066666666666666}
                    stroke-linejoin="round"
                    stroke-linecap="butt"
                  ></path>`:C}<path
              d=${s}
              fill="none"
              stroke=${r.inkDark}
              stroke-width=${.7466666666666666}
              stroke-linejoin="round"
              stroke-linecap="butt"
            ></path
            ><path
              d=${s}
              fill="none"
              stroke=${u?r.error:this._edgeStroke(o,t)}
              stroke-width=${2/3}
              stroke-linejoin="round"
              stroke-linecap="butt"
            ></path
            >${re}`})}
        ${this._connectionContactLines(t).map(e=>S`<line
            x1=${e.x1}
            y1=${e.y1}
            x2=${e.x2}
            y2=${e.y2}
            stroke=${r.inkDark}
            stroke-width="3"
            vector-effect="non-scaling-stroke"
            stroke-linecap="butt"
          ></line>`)}
        ${this._map.links.filter(e=>e.from.floor_id===t.id||e.to.floor_id===t.id).map(e=>{let n=e.from.floor_id===t.id?e.from:e.to,i=n.x+.5,a=n.y+.5,o=.32,s=l?.type===`link`&&l.linkId===e.id,u=c.has(e.id),d=this._overlay&&!u?this._linkHeat(e):null,f=d===null?0:e.from.floor_id===t.id?d.watts:-d.watts,p=d!==null&&Math.abs(d.watts)>=1;return S`<polygon
              points="${i},${a-o} ${i+o},${a} ${i},${a+o} ${i-o},${a}"
              fill=${u?r.error:r.link}
              stroke=${s?r.accent:r.inkDark}
              stroke-width=${s?.1:.07}
            ></polygon
            >${p?S`<polygon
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
                      stroke-width=${te*.18}
                      font-size=${te}
                      >${ll(d?.watts??0)}</text
                    >`:C}`})}
        ${this._linkFrom&&this._linkFrom.floor_id===t.id?S`<polygon
                points="${this._linkFrom.x+.5},${this._linkFrom.y+.18} ${this._linkFrom.x+.82},${this._linkFrom.y+.5} ${this._linkFrom.x+.5},${this._linkFrom.y+.82} ${this._linkFrom.x+.18},${this._linkFrom.y+.5}"
                fill="none"
                stroke=${r.accent}
                stroke-width="2"
                vector-effect="non-scaling-stroke"
                stroke-dasharray="6 5"
              ></polygon>`:C}
        ${t.placements.map(e=>{let t=s.has(e.id),n=e.kind===`entity`?this.hass?.states?.[e.entity_id??``]?.attributes?.friendly_name??e.entity_id??`?`:e.label??`?`,i=l?.type===`placement`&&l.placementId===e.id,a=t?r.error:e.color??r.placement,{ink:o,halo:c}=nl(a);return S`<g>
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
    `}_renderFloorCard(e){let t=this._floor(),n=Object.values(this.hass?.floors??{}),r=new Map((this._orphans?.floors??[]).map(e=>[e.floor_id,e.ha_floor_id]));return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.floors`,e)}</span></summary>
        <div class="stack">
          ${this._map.floors.map(t=>x`<button
                class="row-btn"
                aria-pressed=${t.id===this._floorId?`true`:`false`}
                @click=${()=>{this._floorId=t.id,this._targetAreaId=t.areas[0]?.area_id??``,this._existingAreaId=``,this._edgeAnchors=[],this._fitPending=!0}}
              >
                <span class="nm">${t.name||t.id}</span>
                ${r.has(t.id)?x`<span class="orphan-tag">${A(`map.floor.orphan`,e)}</span>`:C}
                <span class="meta">L${t.level}</span>
              </button>`)}
          <ha-button appearance="outlined" @click=${this._addFloor}>
            ${A(`map.floor.add`,e)}
          </ha-button>
        </div>
        ${t?x`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <input
                    class="txt"
                    type="text"
                    aria-label=${A(`map.floor.name`,e)}
                    .value=${t.name}
                    @change=${e=>{let n=e.target.value.trim();n&&this._setMap(this._mutate(e=>{e.floors.find(e=>e.id===t.id).name=n}))}}
                  />
                  <div class="field-grid">
                    <rs-number-field
                      .label=${A(`map.floor.level`,e)}
                      .value=${t.level}
                      .step=${1}
                      .min=${-10}
                      .max=${50}
                      @value-changed=${e=>this._setMap(this._mutate(n=>{n.floors.find(e=>e.id===t.id).level=Math.round(e.detail.value)}))}
                    ></rs-number-field>
                    <rs-field .label=${A(`map.floor.ha_floor`,e)}>
                      <select
                        class="txt"
                        .value=${t.ha_floor_id??``}
                        @change=${e=>{let n=e.target.value;this._existingAreaId=``,this._setMap(this._mutate(e=>{let r=e.floors.find(e=>e.id===t.id);n?r.ha_floor_id=n:delete r.ha_floor_id}))}}
                      >
                        <option value="">${A(`map.floor.none`,e)}</option>
                        ${n.map(e=>x`<option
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
                      ${A(`map.floor.delete`,e)}
                    </ha-button>
                  </div>
                </div>
              `:C}
      </details>
    `}_renderAreasCard(e){let t=this._floor(),n=new Set((this._orphans?.areas??[]).map(e=>e.area_id)),r=new Set(this._map.floors.flatMap(e=>e.areas.map(e=>e.area_id))),i=Al(this.hass?.areas,t?.ha_floor_id,r),a=i.some(e=>e.area_id===this._existingAreaId)?this._existingAreaId:``;return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.areas`,e)}</span></summary>
        ${!t||!t.areas.length?x`<p class="note">${A(`map.area.none_on_floor`,e)}</p>`:x`<div class="stack">
                ${t.areas.map(t=>{let r=this._tempOf(t.area_id),i=t.area_id===this._targetAreaId;return x`<button
                    class="row-btn"
                    aria-pressed=${i?`true`:`false`}
                    @click=${()=>{this._targetAreaId=t.area_id,this._sel={type:`area`,areaId:t.area_id},this._tool===`select`&&(this._tool=`paint`)}}
                  >
                    <span class="dot" style="background:${t.color}"></span>
                    <span class="nm">${t.name}</span>
                    ${n.has(t.area_id)?x`<span class="orphan-tag">${A(`map.area.orphan`,e)}</span>`:C}
                    <span class="meta"
                      >${A(`map.area.cells`,e,{count:t.cells.length})}${this._overlay&&r!==null?` · ${M(r,1,1)} °C`:``}</span
                    >
                  </button>`})}
              </div>`}
        ${t?x`
                <div class="stack" style="margin-top: var(--rs-space-4)">
                  <div class="field-grid">
                    <input
                      class="txt"
                      type="text"
                      placeholder=${A(`map.area.new_name_placeholder`,e)}
                      .value=${this._newAreaName}
                      @input=${e=>this._newAreaName=e.target.value}
                      @keydown=${e=>{e.key===`Enter`&&this._createAreaFromName()}}
                    />
                    <rs-number-field
                      .label=${A(`map.area.height`,e)}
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
                    ${A(`map.area.create`,e)}
                  </ha-button>
                  ${i.length?x`<rs-field .label=${A(`map.area.add_existing`,e)}>
                          <div style="display:flex;gap:var(--rs-space-2)">
                            <select
                              class="txt"
                              .value=${a}
                              @change=${e=>this._existingAreaId=e.target.value}
                            >
                              <option value="">-</option>
                              ${i.map(e=>x`<option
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
                              ${A(`map.area.add_existing`,e)}
                            </ha-button>
                          </div>
                        </rs-field>`:C}
                </div>
              `:C}
      </details>
    `}_renderPlacementForm(e){return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.tool.place`,e)}</span></summary>
        <div class="stack">
          <rs-segmented
            .label=${A(`map.tool.place`,e)}
            .options=${[{value:`entity`,label:A(`map.placement.entity`,e)},{value:`object`,label:A(`map.placement.object`,e)}]}
            .value=${this._placementKind}
            @value-changed=${e=>this._placementKind=e.detail.value}
          ></rs-segmented>
          ${this._placementKind===`entity`?x`<ha-entity-picker
                  .hass=${this.hass}
                  .value=${this._pendingEntity}
                  .label=${A(`map.placement.entity`,e)}
                  @value-changed=${e=>this._pendingEntity=e.detail?.value??``}
                ></ha-entity-picker>`:x`<div class="field-grid">
                  <input
                    class="txt"
                    type="text"
                    placeholder=${A(`map.placement.label`,e)}
                    aria-label=${A(`map.placement.label`,e)}
                    .value=${this._pendingLabel}
                    @input=${e=>this._pendingLabel=e.target.value}
                  />
                  <input
                    class="txt"
                    type="color"
                    aria-label=${A(`map.placement.color`,e)}
                    .value=${this._pendingColor}
                    @input=${e=>this._pendingColor=e.target.value}
                  />
                  <input
                    class="txt"
                    type="text"
                    placeholder=${A(`map.placement.icon`,e)}
                    aria-label=${A(`map.placement.icon`,e)}
                    .value=${this._pendingIcon}
                    @input=${e=>this._pendingIcon=e.target.value}
                  />
                </div>`}
        </div>
      </details>
    `}_rField(e,t,n){return x`<rs-number-field
      allow-empty
      .label=${A(`map.edge.r_value`,e)}
      .value=${t}
      .suffix=${`m²K/W`}
      .step=${.05}
      .min=${.01}
      @value-changed=${e=>n(e.detail.value===null?null:e.detail.value)}
    ></rs-number-field>`}_measureField(e,t,n,r){return x`<rs-number-field
      allow-empty
      .label=${t}
      .value=${this._lenDisplay(n)}
      .suffix=${this._unitSuffix}
      .step=${this._lenStep}
      .min=${0}
      @value-changed=${e=>r(e.detail.value===null?null:this._lenFromDisplay(e.detail.value))}
    ></rs-number-field>`}_renderSelectedArea(e){let t=this._selectedArea();if(!t)return C;let{area:n,floor:r}=t,i=this._tempOf(n.area_id),a=Bl(r,n,this._tileM),o=this._dirty?void 0:this._derived?.floors.find(e=>e.id===r.id)?.areas[n.area_id];return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${n.name}</span></summary>
        <div class="stack">
          <input
            class="txt"
            type="text"
            aria-label=${A(`map.area.name`,e)}
            .value=${n.name}
            @change=${e=>{let t=e.target.value.trim();t&&this._patchArea(n.area_id,{name:t})}}
          />
          <div class="field-grid">
            <input
              class="txt"
              type="color"
              aria-label=${A(`map.area.color`,e)}
              .value=${n.color.startsWith(`#`)?n.color.slice(0,7):n.color}
              @change=${e=>this._patchArea(n.area_id,{color:e.target.value})}
            />
            <rs-number-field
              .label=${A(`map.area.height`,e)}
              .value=${this._lenDisplay(n.height_m)}
              .suffix=${this._unitSuffix}
              .step=${.5}
              .min=${this._lenDisplay(.1)??.1}
              @value-changed=${e=>this._patchArea(n.area_id,{height_m:this._lenFromDisplay(e.detail.value)})}
            ></rs-number-field>
          </div>
          <div class="stats">
            <span class="k">${A(`map.area.cells`,e,{count:n.cells.length})}</span>
            <span></span>
            <span class="k">${A(`map.stats.area_area`,e)}</span>
            <span class="v">${this._fmtM2(a.floor_area_m2)}</span>
            <span class="k">${A(`map.stats.area_volume`,e)}</span>
            <span class="v">${M(a.volume_m3,1,1)} m³</span>
            <span class="k">${A(`map.stats.perimeter`,e)}</span>
            <span class="v">${this._fmtM(a.perimeter_m)}</span>
            <span class="k">${A(`map.stats.exterior_perimeter`,e)}</span>
            <span class="v"
              >${this._fmtM(o?o.exterior_perimeter_m:a.exterior_perimeter_m)}</span
            >
            ${i===null?C:x`<span class="k"
                      >${A(`map.stats.temp`,e,{value:M(i,1,1)})}</span
                    ><span></span>`}
          </div>
          <div class="actions">
            ${this.rooms?.[n.area_id]?x`<ha-button
                    appearance="outlined"
                    @click=${()=>this.dispatchEvent(new CustomEvent(`room-selected`,{detail:{areaId:n.area_id},bubbles:!0,composed:!0}))}
                  >
                    ${A(`map.area.open_room`,e)}
                  </ha-button>`:C}
            <ha-button appearance="plain" @click=${()=>this._deleteSelectedArea()}>
              ${A(`map.area.delete`,e)}
            </ha-button>
          </div>
        </div>
      </details>
    `}_renderSelectedEdge(e){let t=this._selectedEdge();if(!t)return C;let{floor:n,edge:r}=t,i=this._connectionEdges(n,r),[a,o]=El(n,r),s=a===null!=(o===null),c=a&&o?A(`map.edge.interior`,e,{a:a.name,b:o.name}):A(`map.edge.exterior`,e,{a:(a??o)?.name??`?`}),l=a&&o?Math.min(a.height_m,o.height_m):(a??o)?.height_m??2.5,u=pl(i,this._tileM,l),d=Yc(r.kind),f=Xc(r.kind,r.preset),p=f?.id??`custom`,m=a&&o?al(r.kind,u.flow_area_m2):0,h=this._heatForEdges(n,i),g=this._exteriorRunInfo(n).get(dl(r)),_=s&&g?`${A(`map.edge.external_share`,e,{share:M(g.share*100,0,0)})}${g.watts!==null&&g.rate!==null?` · ${A(`map.edge.external_live`,e,{value:ll(g.watts),rate:M(Math.abs(g.rate),2,2)})}`:``}`:``,ee=h&&Math.abs(h.watts)>=.5?` · ${A(`map.flow.now`,e,{value:ll(h.watts),from:h.watts>=0?h.from.name:h.to.name,to:h.watts>=0?h.to.name:h.from.name})}`:``,v=h&&a&&o?A(`map.edge.live_rates`,e,{a:a.name,aRate:M((h.watts>=0?-1:1)*Math.abs(h.watts)/this._capacityOf(a.area_id),2,2),b:o.name,bRate:M((h.watts>=0?1:-1)*Math.abs(h.watts)/this._capacityOf(o.area_id),2,2)}):``;return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${c}</span></summary>
        <div class="stack">
          <rs-segmented
            wrap
            .label=${A(`detail.boundaries.kind`,e)}
            .options=${[{value:`opening`,label:A(`detail.boundaries.kind_opening`,e)},{value:`door`,label:A(`detail.boundaries.kind_door`,e)},{value:`window`,label:A(`map.edge.kind_window`,e)},...s?[{value:`wall`,label:A(`map.edge.kind_wall`,e)}]:[]]}
            .value=${r.kind}
            @value-changed=${e=>this._patchEdge(r.id,{kind:e.detail.value})}
          ></rs-segmented>
          ${d?x`<rs-field
                  .label=${A(`map.edge.preset`,e)}
                  .hint=${f?.note??``}
                >
                  <select
                    class="txt"
                    .value=${p}
                    @change=${e=>{let t=d.find(t=>t.id===e.target.value);t&&this._patchEdge(r.id,{preset:t.id,...t.id===`custom`?{}:{r_value:t.r_value},panel_layout:t.panel_layout,...t.id===`double_patio`?{panel_count:2}:{}})}}
                  >
                    ${d.map(e=>x`<option value=${e.id} ?selected=${e.id===p}>
                          ${e.label}
                        </option>`)}
                  </select>
                </rs-field>`:C}
          <input
            class="txt"
            type="text"
            placeholder=${A(`map.edge.label`,e)}
            aria-label=${A(`map.edge.label`,e)}
            .value=${r.label??``}
            @change=${e=>{let t=e.target.value.trim();this._patchEdge(r.id,{label:t||void 0})}}
          />
          <ha-entity-picker
            .hass=${this.hass}
            .includeDomains=${[`binary_sensor`]}
            .value=${r.sensor_entity??``}
            .label=${A(`map.edge.sensor`,e)}
            @value-changed=${e=>{let t=(e.detail?.value??``).trim();this._patchEdge(r.id,{sensor_entity:t||void 0})}}
          ></ha-entity-picker>
          <rs-field
            .label=${A(`map.edge.boundary_id`,e)}
            .hint=${A(`map.edge.boundary_hint`,e)}
          >
            <input
              class="txt"
              type="text"
              .value=${r.boundary_id??``}
              @change=${e=>{let t=e.target.value.trim();this._patchEdge(r.id,{boundary_id:t||void 0})}}
            />
          </rs-field>
          <div class="field-grid">
            ${this._measureField(e,A(`map.edge.width`,e),u.width_m,e=>this._patchEdge(r.id,{width_m:e??void 0}))}
            ${this._measureField(e,A(`map.edge.height`,e),u.height_m,e=>this._patchEdge(r.id,{height_m:e??void 0}))}
            ${r.kind===`window`?this._measureField(e,A(`map.edge.sill`,e),u.sill_m,e=>this._patchEdge(r.id,{sill_m:e??void 0})):C}
            ${d||s?this._rField(e,u.r_value,e=>this._patchEdge(r.id,{r_value:e??void 0,preset:Wc})):C}
            ${r.kind===`door`?x`<rs-number-field
                    .label=${A(`map.edge.panels`,e)}
                    .value=${r.panel_count??1}
                    .step=${1}
                    .min=${1}
                    .max=${8}
                    @value-changed=${e=>this._patchEdge(r.id,{panel_count:Math.round(e.detail.value)})}
                  ></rs-number-field>`:C}
          </div>
          <p class="note">
            ${A(`map.edge.flow_area`,e,{value:M(u.flow_area_m2,2,2)})}
            ${m>0?` · ${A(`map.edge.conductance`,e,{value:M(m,0,0)})}`:``}${ee}
          </p>
          ${v?x`<p class="note">${v}</p>`:C}
          ${!h&&a&&o&&r.kind!==`window`?x`<p class="note">${A(`map.edge.no_temp_long`,e)}</p>`:C}
          ${_?x`<p class="note">${_}</p>`:C}
          <div class="actions">
            <ha-button appearance="plain" @click=${()=>this._deleteEdge(r.id)}>
              ${A(`map.edge.delete`,e)}
            </ha-button>
          </div>
        </div>
      </details>
    `}_renderConnectionsCard(e){let t=this._floor();if(!t)return C;let n=this._selectedEdge(),r=n?dl(n.edge):null,i=t=>A(t===`opening`?`detail.boundaries.kind_opening`:t===`door`?`detail.boundaries.kind_door`:t===`window`?`map.edge.kind_window`:`map.edge.kind_wall`,e),a={wall:0,door:1,opening:2,window:3},o=[...fl(t.edges).entries()].sort((e,t)=>a[e[1][0].kind]-a[t[1][0].kind]||e[1][0].id.localeCompare(t[1][0].id));return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.connections`,e)}</span></summary>
        <div class="stack">
          ${o.length?o.map(([n,a])=>{let o=a[0],[s,c]=El(t,o),l=s&&c?A(`map.edge.interior`,e,{a:s.name,b:c.name}):A(`map.edge.exterior`,e,{a:(s??c)?.name??`?`}),u=s&&c?Math.min(s.height_m,c.height_m):(s??c)?.height_m??2.5,d=pl(a,this._tileM,u);return x`<button
                    class="row-btn"
                    aria-pressed=${r===n?`true`:`false`}
                    @click=${()=>{this._sel={type:`edge`,edgeId:o.id},this._tool=`select`,this._edgeAnchors=[]}}
                  >
                    <span class="nm">${i(o.kind)} · ${l}</span>
                    <span class="meta"
                      >${this._fmtM(d.width_m)} × ${this._fmtM(d.height_m)} · R
                      ${M(d.r_value,2,2)}</span
                    >
                  </button>`}):x`<p class="note">${A(`map.connection.none`,e)}</p>`}
        </div>
      </details>
    `}_renderLinksCard(e){let t=this._selectedLink(),n=``;if(t){let r=this._map.floors.find(e=>e.id===t.from.floor_id)?.areas.find(e=>e.area_id===t.from.area_id)?.height_m,i=this._map.floors.find(e=>e.id===t.to.floor_id)?.areas.find(e=>e.area_id===t.to.area_id)?.height_m;if(r!==void 0&&i!==void 0){let a=ul(t,this._tileM,r,i),o=al(t.kind,a.flow_area_m2);n=`${A(`map.link.plan_area`,e,{value:M(a.plan_area_m2,2,2)})} · ${A(`map.edge.flow_area`,e,{value:M(a.flow_area_m2,2,2)})} · ${A(`map.edge.conductance`,e,{value:M(o,0,0)})}`;let s=this._linkHeat(t);s&&Math.abs(s.watts)>=.5&&(n+=` · ${A(`map.flow.now`,e,{value:ll(s.watts),from:s.watts>=0?s.fromName:s.toName,to:s.watts>=0?s.toName:s.fromName})}`)}}return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.link.title`,e)}</span></summary>
        <div class="stack">
          <rs-segmented
            .label=${A(`detail.boundaries.kind`,e)}
            .options=${[{value:`opening`,label:A(`detail.boundaries.kind_opening`,e)},{value:`door`,label:A(`detail.boundaries.kind_door`,e)}]}
            .value=${t?t.kind:this._linkKind}
            @value-changed=${e=>{let n=e.detail.value;t?this._patchLink(t.id,{kind:n}):this._linkKind=n}}
          ></rs-segmented>
          ${this._linkFrom?x`<p class="note">
                  ${A(`map.link.first_anchor`,e,{floor:this._map.floors.find(e=>e.id===this._linkFrom.floor_id)?.name??``,area:this._areaName(this._linkFrom.area_id)})}
                </p>`:C}
          ${this._map.links.length===0?x`<p class="note">${A(`map.link.none`,e)}</p>`:this._map.links.map(e=>x`<button
                      class="row-btn"
                      aria-pressed=${t?.id===e.id?`true`:`false`}
                      @click=${()=>this._sel={type:`link`,linkId:e.id}}
                    >
                      <span class="nm"
                        >${e.label||`${this._areaName(e.from.area_id)} → ${this._areaName(e.to.area_id)}`}</span
                      >
                      <span class="meta">${e.kind}</span>
                    </button>`)}
          ${t?x`
                  <input
                    class="txt"
                    type="text"
                    placeholder=${A(`map.edge.label`,e)}
                    aria-label=${A(`map.edge.label`,e)}
                    .value=${t.label??``}
                    @change=${e=>{let n=e.target.value.trim();this._patchLink(t.id,{label:n||void 0})}}
                  />
                  <ha-entity-picker
                    .hass=${this.hass}
                    .includeDomains=${[`binary_sensor`]}
                    .value=${t.sensor_entity??``}
                    .label=${A(`map.edge.sensor`,e)}
                    @value-changed=${e=>{let n=(e.detail?.value??``).trim();this._patchLink(t.id,{sensor_entity:n||void 0})}}
                  ></ha-entity-picker>
                  ${t.kind===`door`&&!t.sensor_entity?x`<rs-segmented
                          wrap
                          .label=${A(`map.link.default_state`,e)}
                          .options=${[{value:`open`,label:A(`detail.boundaries.state_open`,e)},{value:`closed`,label:A(`detail.boundaries.state_closed`,e)}]}
                          .value=${t.default_state??`closed`}
                          @value-changed=${e=>this._patchLink(t.id,{default_state:e.detail.value})}
                        ></rs-segmented>`:C}
                  <input
                    class="txt"
                    type="text"
                    placeholder=${A(`map.edge.boundary_id`,e)}
                    aria-label=${A(`map.edge.boundary_id`,e)}
                    .value=${t.boundary_id??``}
                    @change=${e=>{let n=e.target.value.trim();this._patchLink(t.id,{boundary_id:n||void 0})}}
                  />
                  <div class="field-grid">
                    ${this._measureField(e,A(`map.edge.width`,e),t.width_m,e=>this._patchLink(t.id,{width_m:e??void 0}))}
                    ${this._measureField(e,A(`map.edge.height`,e),t.height_m,e=>this._patchLink(t.id,{height_m:e??void 0}))}
                    ${this._measureField(e,A(`map.link.depth`,e),t.depth_m,e=>this._patchLink(t.id,{depth_m:e??void 0}))}
                  </div>
                  ${n?x`<p class="note">${n}</p>`:C}
                  <div class="actions">
                    <ha-button appearance="plain" @click=${()=>this._deleteLink(t.id)}>
                      ${A(`map.link.delete`,e)}
                    </ha-button>
                  </div>
                `:C}
        </div>
      </details>
    `}_renderSelectedPlacement(e){let t=this._selectedPlacement();if(!t)return C;let{placement:n}=t,r=(this._orphans?.placements??[]).some(e=>e.id===n.id),i=n.kind===`entity`?this.hass?.states?.[n.entity_id??``]?.attributes?.friendly_name??n.entity_id??``:n.label??``;return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${i}</span></summary>
        <p class="note">
          ${n.kind===`entity`?A(`map.placement.kind_entity`,e):A(`map.placement.kind_object`,e)}
          · ${this._areaName(n.area_id)}
          ${r?` · ${A(`map.area.orphan`,e)}`:``}
        </p>
        <div class="actions">
          <ha-button appearance="plain" @click=${()=>this._deletePlacement(n.id)}>
            ${A(`map.placement.delete`,e)}
          </ha-button>
        </div>
      </details>
    `}_renderStatsAndOrphans(e){let t=(()=>{if(!this._dirty&&this._derived)return{area:this._derived.floor_area_m2,volume:this._derived.volume_m3};let e=0,t=0;for(let n of this._map?.floors??[])for(let r of n.areas){let n=r.cells.length*this._tileM*this._tileM;e+=n,t+=n*r.height_m}return{area:e,volume:t}})(),n=this._orphans,r=n?n.areas.length+n.floors.length+n.placements.length+n.sensors.length:0;return x`
      <details class="card collapsible" open>
        <summary><span class="card-title">${A(`map.stats.house_area`,e)}</span></summary>
        <div class="stats">
          <span class="k">${A(`map.stats.house_area`,e)}</span>
          <span class="v">${this._fmtM2(t.area)}</span>
          <span class="k">${A(`map.stats.house_volume`,e)}</span>
          <span class="v">${M(t.volume,1,1)} m³</span>
        </div>
        ${this._overlay?x`<p class="note">${A(`map.flow.legend`,e)}</p>
                ${this.outdoorTemp===null?C:x`<p class="note">${A(`map.flow.exterior`,e)}</p>`}`:C}
        ${r?x`<h3 class="card-title" style="margin-top: var(--rs-space-4)">
                  ${A(`map.orphans.title`,e)}
                </h3>
                <div class="stack">
                  ${(n?.areas??[]).map(t=>x`<p class="warn-text">
                        ${A(`map.orphans.area`,e,{name:t.name})}
                      </p>`)}
                  ${(n?.floors??[]).map(t=>x`<p class="warn-text">
                        ${A(`map.orphans.floor`,e,{name:this._map?.floors.find(e=>e.id===t.floor_id)?.name??t.floor_id})}
                      </p>`)}
                  ${(n?.placements??[]).map(t=>x`<p class="warn-text">
                        ${A(`map.orphans.placement`,e,{id:t.id})}
                      </p>`)}
                  ${(n?.sensors??[]).map(t=>x`<p class="warn-text">
                        ${A(`map.orphans.sensor`,e,{id:t.id})}
                      </p>`)}
                </div>`:C}
      </details>
    `}render(){let e=this.hass?.language??`en`;if(this._loading&&!this._map)return x`<div class="card">${A(`map.loading`,e)}</div>`;if(!this._map)return x`
        <div class="card" role="alert">
          <p class="warn-text">${A(`map.load_error`,e,{error:this._error})}</p>
          <ha-button @click=${()=>void this._load()}>${A(`common.retry`,e)}</ha-button>
        </div>
      `;let t=this._floor()?.areas.find(e=>e.area_id===this._targetAreaId),n={select:`map.hint.select`,paint:`map.hint.paint`,erase:`map.hint.erase`,edge:`map.hint.edge`,edgeErase:`map.hint.edge_erase`,place:`map.hint.place`,link:`map.hint.link`}[this._tool];return x`
      ${this._error?x`<p class="rs-alert" role="alert">${this._error}</p>`:C}
      ${this._conflict?x`<div class="card" style="margin-bottom: var(--rs-space-4)">
              <p class="warn-text">${A(`error.revision_conflict`,e)}</p>
              <div class="actions">
                <ha-button @click=${()=>void this._load()}
                  >${A(`map.reload`,e)}</ha-button
                >
              </div>
            </div>`:C}
      <div class="layout">
        <div class="card">
          <div class="toolbar">
            <rs-segmented
              wrap
              .label=${A(`map.tool.select`,e)}
              .options=${this._toolOptions(e)}
              .value=${this._tool}
              @value-changed=${e=>{this._tool=e.detail.value,this._edgeAnchors=[],this._recentPaint=null,this._error=``}}
            ></rs-segmented>
          </div>
          ${this._tool===`edge`||this._tool===`edgeErase`?x`<div class="toolbar">
                  <rs-segmented
                    .label=${A(`detail.boundaries.kind`,e)}
                    .options=${[{value:`opening`,label:A(`detail.boundaries.kind_opening`,e)},{value:`door`,label:A(`detail.boundaries.kind_door`,e)},{value:`window`,label:A(`map.edge.kind_window`,e)},{value:`wall`,label:A(`map.edge.kind_wall`,e)}]}
                    .value=${this._edgeKind}
                    @value-changed=${e=>this._edgeKind=e.detail.value}
                  ></rs-segmented>
                  ${this._edgeAnchors.length>=2?x`<ha-button appearance="outlined" @click=${()=>this._finishEdgeRun()}>
                          ${A(`map.edge.finish`,e)}
                        </ha-button>`:C}
                  ${this._edgeAnchors.length?x`<ha-button
                          appearance="plain"
                          @click=${()=>{this._edgeAnchors=[],this._error=``}}
                        >
                          ${A(`map.edge.cancel`,e)}
                        </ha-button>`:C}
                </div>`:C}
          <div class="toolbar">
            <rs-icon-button
              icon="mdi:magnify-minus-outline"
              .label=${A(`map.zoom_out`,e)}
              @click=${()=>this._zoom(1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:magnify-plus-outline"
              .label=${A(`map.zoom_in`,e)}
              @click=${()=>this._zoom(1/1.25)}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:fullscreen"
              .label=${A(`map.fit`,e)}
              @click=${()=>this._fitView()}
            ></rs-icon-button>
            <rs-icon-button
              icon="mdi:thermometer"
              .label=${A(`map.overlay`,e)}
              .pressed=${this._overlay}
              @click=${()=>this._overlay=!this._overlay}
            ></rs-icon-button>
            <rs-icon-button
              icon=${this._theme()===`dark`?`mdi:weather-night`:`mdi:white-balance-sunny`}
              .label=${A(`map.plan_theme`,e)}
              .pressed=${this._theme()===`dark`}
              @click=${()=>this._togglePlanTheme()}
            ></rs-icon-button>
            <span class="grow"></span>
            <rs-segmented
              .label=${A(`map.mode.label`,e)}
              .options=${[{value:`0.5m`,label:A(`map.mode.metric`,e)},{value:`1ft`,label:A(`map.mode.imperial`,e)}]}
              .value=${this._map.tile}
              @value-changed=${e=>void this._onModeChanged(e.detail.value)}
            ></rs-segmented>
          </div>
          <div class="plan-wrap">${this._renderPlan(e)}${this._renderWindRose(e)}</div>
          <div class="hint-bar">
            <span>
              ${this._linkFrom&&this._tool===`link`?A(`map.link.first_anchor`,e,{floor:this._map.floors.find(e=>e.id===this._linkFrom.floor_id)?.name??``,area:this._areaName(this._linkFrom.area_id)}):A(n,e)}
              ${this._tool===`paint`&&t?` ${A(`map.area.paint_target`,e)}: ${t.name}`:``}
            </span>
            <span>
              ${this._hover?`${this._hover.x}, ${this._hover.y}`:``}${this._dirty?` · ${A(`map.unsaved`,e)}`:``}
            </span>
          </div>
          <div class="toolbar" style="margin-top: var(--rs-space-3)">
            ${this._dirty?x`<ha-button appearance="plain" @click=${()=>void this._load()}>
                    ${A(`map.reload`,e)}
                  </ha-button>`:C}
            <span class="grow"></span>
            <ha-button
              variant="brand"
              ?disabled=${this._busy||!this._dirty}
              @click=${()=>void this._saveMap(this._map)}
            >
              ${A(`map.save`,e)}
            </ha-button>
          </div>
        </div>

        <div>
          ${this._renderFloorCard(e)} ${this._renderAreasCard(e)} ${this._renderSelectedArea(e)}
          ${this._renderSelectedEdge(e)} ${this._renderSelectedPlacement(e)}
          ${this._renderConnectionsCard(e)} ${this._renderLinksCard(e)}
          ${this._renderPlacementForm(e)}
          ${this._selResolved()?C:x`<details class="card collapsible" open>
                  <summary><span class="card-title">${A(`map.selection`,e)}</span></summary>
                  <p class="note">${A(`map.selected.none`,e)}</p>
                </details>`}
          ${this._renderStatsAndOrphans(e)}
        </div>
      </div>

      <rs-edit-dialog
        .open=${this._preview!==null}
        .heading=${A(`map.mode.preview_title`,e)}
        @rs-dialog-closed=${()=>{this._preview=null,this._previewTile=null}}
      >
        <p>${A(`map.mode.preview_body`,e)}</p>
        ${(this._preview?.height_changes??[]).length?x`<div class="stack">
                ${(this._preview.height_changes??[]).slice(0,8).map(t=>x`<p class="note">
                      ${A(`map.mode.height_change`,e,{name:this._areaName(t.area_id),old:M(t.old_height_m,2,2),new:M(t.new_height_m,2,2)})}
                    </p>`)}
                ${(this._preview.height_changes??[]).length>8?x`<p class="note">
                        ${A(`map.mode.more_changes`,e,{count:(this._preview.height_changes??[]).length-8})}
                      </p>`:C}
              </div>`:C}
        <div class="actions" style="justify-content:flex-end">
          <ha-button
            appearance="plain"
            @click=${()=>{this._preview=null,this._previewTile=null}}
          >
            ${A(`detail.cancel`,e)}
          </ha-button>
          <ha-button variant="brand" @click=${()=>void this._confirmModeSwitch()}>
            ${A(`map.mode.confirm`,e)}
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
    `}};R([D({attribute:!1})],Q.prototype,`hass`,void 0),R([D({attribute:!1})],Q.prototype,`rooms`,void 0),R([D({type:Number})],Q.prototype,`outdoorTemp`,void 0),R([D({attribute:!1})],Q.prototype,`boundaryFlow`,void 0),R([O()],Q.prototype,`_map`,void 0),R([O()],Q.prototype,`_derived`,void 0),R([O()],Q.prototype,`_orphans`,void 0),R([O()],Q.prototype,`_loading`,void 0),R([O()],Q.prototype,`_error`,void 0),R([O()],Q.prototype,`_conflict`,void 0),R([O()],Q.prototype,`_dirty`,void 0),R([O()],Q.prototype,`_floorId`,void 0),R([O()],Q.prototype,`_tool`,void 0),R([O()],Q.prototype,`_overlay`,void 0),R([O()],Q.prototype,`_targetAreaId`,void 0),R([O()],Q.prototype,`_sel`,void 0),R([O()],Q.prototype,`_edgeKind`,void 0),R([O()],Q.prototype,`_linkKind`,void 0),R([O()],Q.prototype,`_linkFrom`,void 0),R([O()],Q.prototype,`_edgeAnchors`,void 0),R([O()],Q.prototype,`_placementKind`,void 0),R([O()],Q.prototype,`_pendingEntity`,void 0),R([O()],Q.prototype,`_pendingLabel`,void 0),R([O()],Q.prototype,`_pendingIcon`,void 0),R([O()],Q.prototype,`_pendingColor`,void 0),R([O()],Q.prototype,`_planTheme`,void 0),R([O()],Q.prototype,`_newAreaName`,void 0),R([O()],Q.prototype,`_newAreaHeightM`,void 0),R([O()],Q.prototype,`_existingAreaId`,void 0),R([O()],Q.prototype,`_view`,void 0),R([O()],Q.prototype,`_hover`,void 0),R([O()],Q.prototype,`_preview`,void 0),R([O()],Q.prototype,`_previewTile`,void 0),R([O()],Q.prototype,`_confirm`,void 0),R([O()],Q.prototype,`_busy`,void 0),Q=R([E(`rs-house-map`)],Q),qe();var{I:Vl}=We,Hl=e=>e,Ul=()=>document.createComment(``),Wl=(e,t,n)=>{let r=e._$AA.parentNode,i=t===void 0?e._$AB:t._$AA;if(n===void 0)n=new Vl(r.insertBefore(Ul(),i),r.insertBefore(Ul(),i),e,e.options);else{let t=n._$AB.nextSibling,a=n._$AM,o=a!==e;if(o){let t;n._$AQ?.(e),n._$AM=e,n._$AP!==void 0&&(t=e._$AU)!==a._$AU&&n._$AP(t)}if(t!==i||o){let e=n._$AA;for(;e!==t;){let t=Hl(e).nextSibling;Hl(r).insertBefore(e,i),e=t}}}return n},Gl=(e,t,n=e)=>(e._$AI(t,n),e),Kl={},ql=(e,t=Kl)=>e._$AH=t,Jl=e=>e._$AH,Yl=e=>{e._$AR(),e._$AA.remove()};qe();var Xl=(e,t,n)=>{let r=new Map;for(let i=t;i<=n;i++)r.set(e[i],i);return r},Zl=Ta(class extends Ea{constructor(e){if(super(e),e.type!==wa.CHILD)throw Error(`repeat() can only be used in text expressions`)}dt(e,t,n){let r;n===void 0?n=t:t!==void 0&&(r=t);let i=[],a=[],o=0;for(let t of e)i[o]=r?r(t,o):o,a[o]=n(t,o),o++;return{values:a,keys:i}}render(e,t,n){return this.dt(e,t,n).values}update(e,[t,n,r]){let i=Jl(e),{values:a,keys:o}=this.dt(t,n,r);if(!Array.isArray(i))return this.ut=o,a;let s=this.ut??=[],c=[],l,u,d=0,f=i.length-1,p=0,m=a.length-1;for(;d<=f&&p<=m;)if(i[d]===null)d++;else if(i[f]===null)f--;else if(s[d]===o[p])c[p]=Gl(i[d],a[p]),d++,p++;else if(s[f]===o[m])c[m]=Gl(i[f],a[m]),f--,m--;else if(s[d]===o[m])c[m]=Gl(i[d],a[m]),Wl(e,c[m+1],i[d]),d++,m--;else if(s[f]===o[p])c[p]=Gl(i[f],a[p]),Wl(e,i[d],i[f]),f--,p++;else if(l===void 0&&(l=Xl(o,p,m),u=Xl(s,d,f)),l.has(s[d])){if(l.has(s[f])){let t=u.get(o[p]),n=t===void 0?null:i[t];if(n===null){let t=Wl(e,i[d]);Gl(t,a[p]),c[p]=t}else c[p]=Gl(n,a[p]),Wl(e,i[d],n),i[t]=null;p++}else Yl(i[f]),f--}else Yl(i[d]),d++;for(;p<=m;){let t=Wl(e,c[m+1]);Gl(t,a[p]),c[p++]=t}for(;d<=f;){let e=i[d++];e!==null&&Yl(e)}return this.ut=o,ql(e,c),Me}});T();var Ql=l`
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
`;T(),k(),z();var $l=300,eu=120,tu=4,nu=15e3,ru=6e3,iu=class extends w{constructor(...e){super(...e),this.config=null,this.climateEntityCount=0,this.tempSensorCount=0,this.controlMode=`rhc`,this.climateControlActive=!0,this.preview=!1,this._pending=null,this._error=``,this._spark=null}static{this.styles=[L,Tn,l`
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
    `]}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._errorTimer)}willUpdate(e){e.has(`config`)&&this._pending&&(_n(this.config?.live)===this._pending.value||Date.now()-this._pending.since>nu)&&(this._pending=null)}get _lang(){return this.hass.language}_kind(){return It(this.config,this.climateEntityCount)}render(){if(!this.hass||!this.area)return C;let e=this._kind(),t=this.config?.display_name||this.area.name,n=this.area.icon||`mdi:texture-box`;if(e===`unconfigured`||e===`empty`)return x`<ha-card ?inert=${this.preview}>
        <div class="inner">
          <div class="head">
            <ha-icon class="ricon" .icon=${n}></ha-icon>
            <h3>${this._link(t)}</h3>
          </div>
          ${this._renderEmpty(e)}
        </div>
      </ha-card>`;let r=this.config?.live,i=e===`controlled`&&Lt(this.config,this.climateControlActive),a=e===`controlled`?zt(this.config,this.climateControlActive):null,o=i&&r?.mode===`heating`&&!r.window_open?`var(--rs-heat)`:i&&r?.mode===`cooling`&&!r.window_open?`var(--rs-cool)`:`var(--secondary-text-color)`;return x`<ha-card ?inert=${this.preview} style="--c: ${o}">
      ${this._renderCurve(o!==`var(--secondary-text-color)`)}
      <div class="inner">
        <div class="head">
          <ha-icon class="ricon" .icon=${n}></ha-icon>
          <h3>${this._link(t)}</h3>
          ${a?x`<span class="state ${a.tone}">
                  <ha-icon .icon=${a.icon}></ha-icon>${A(a.key,this._lang)}${a.power==null?``:` · ${N(a.power)}`}
                </span>`:e===`outdoor`?x`<span class="state">
                    <ha-icon icon="mdi:tree"></ha-icon>${A(`card.outdoor`,this._lang)}
                  </span>`:C}
        </div>
        ${this._renderTemps(e)}
        <div class="grow"></div>
        ${this._renderSlot(e)}
        <div class="bottom">${this._renderBottom(e,i)}</div>
      </div>
      <div class="sr-only" aria-live="polite">${this._error}</div>
    </ha-card>`}_link(e){return this.preview?x`<span>${e}</span>`:x`<a
      class="open"
      href="/thermalaccountant/room/${encodeURIComponent(this.area.area_id)}"
      @click=${this._onOpen}
      >${e}</a
    >`}_renderCurve(e){let t=this.config?.live?.recent_temps;t!==this._sparkFor&&(this._sparkFor=t,this._spark=cn(t,{width:$l,height:eu,padK:1.2}));let n=this._spark;return n?x`<svg
      class="bg"
      viewBox="0 0 ${$l} ${eu}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${S`<defs>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="var(--c)" stop-opacity=${e?.2:.12}></stop>
          <stop offset="1" stop-color="var(--c)" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path d=${n.area} fill="url(#fade)"></path>
      ${n.target?S`<path d=${n.target} fill="none" stroke="var(--secondary-text-color)" stroke-width="1"
              stroke-dasharray="3 3" opacity="0.45" vector-effect="non-scaling-stroke"></path>`:C}
      <path d=${n.line} fill="none" stroke="var(--c)" stroke-width="1.5" stroke-opacity="0.55"
        stroke-linejoin="round" vector-effect="non-scaling-stroke"></path>`}
    </svg>`:C}_renderTemps(e){let t=this.config?.live,n=P(this.hass),r=Qt(t),i=t?.current_humidity;return x`<div class="temps">
      ${r==null?x`<span class="now none">--</span>`:x`<span class="now"
              >${on(r,this.hass)}<small>${n}</small></span
            >`}
      ${i==null?C:x`<span
              class="hum"
              aria-label=${A(`card.humidity`,this._lang,{value:N(i)})}
              ><ha-icon icon="mdi:water-percent" aria-hidden="true"></ha-icon>${N(i)}</span
            >`}
      ${e===`controlled`?this._renderTarget(t):C}
    </div>`}_renderTarget(e){if(e.target_temp==null&&e.heat_target==null)return C;let t=this.config?.climate_mode??`auto`,n=P(this.hass),r=e=>on(e,this.hass,0,1),i=t===`auto`&&e.heat_target!=null&&e.cool_target!=null&&e.heat_target!==e.cool_target?`${r(e.heat_target)}–${r(e.cool_target)}\u00a0${n}`:`${r(e.target_temp??e.heat_target)}\u00a0${n}`;return x`<span class="target">
      <span>${A(`card.target`,this._lang)}</span><b>${i}</b>
    </span>`}_hints(e){return Ht(this.config,e,{climateControlActive:this.climateControlActive,controlMode:this.controlMode,language:this._lang,displayDelta:e=>I(e,this.hass),formatTemp:e=>on(e,this.hass,0,1),unit:P(this.hass)}).filter(e=>e.id!==`not_controlled`)}_renderSlot(e){let t=this._lang,n=this._hints(e).map(e=>({icon:e.icon,text:Kt(e,t),variant:e.severity===`info`?`default`:e.severity}));if(this._error&&n.unshift({icon:`mdi:alert-circle-outline`,text:this._error,variant:`error`}),!n.length)return x`<div class="slot">${this._renderCalm(e)}</div>`;let[r,...i]=n,a=i.length>tu?i.slice(0,3):i,o=i.slice(a.length);return x`<div class="slot">
      <rs-hint-chip
        .icon=${r.icon}
        .text=${r.text}
        .variant=${r.variant}
      ></rs-hint-chip>
      ${a.map(e=>x`<rs-hint-chip
            icon-only
            .icon=${e.icon}
            .text=${e.text}
            .variant=${e.variant}
          ></rs-hint-chip>`)}
      ${o.length?x`<rs-hint-chip
              icon-only
              .short=${`+${o.length}`}
              .text=${o.map(e=>e.text).join(` · `)}
            ></rs-hint-chip>`:C}
    </div>`}_renderCalm(e){let t=this._lang;if(e===`outdoor`||e===`sensor`){let e=this._range();return e?x`<span class="calm"
            ><ha-icon icon="mdi:arrow-expand-vertical"></ha-icon
            ><span>${A(`card.range_recent`,t,e)}</span></span
          >`:C}return Rt(this.config,this.controlMode)===`active`?x`<span class="calm"
        ><ha-icon icon="mdi:brain"></ha-icon><span>${A(`card.rhc_active`,t)}</span></span
      >`:C}_range(){let e=(this.config?.live?.recent_temps??[]).map(e=>e[1]).filter(e=>e!=null&&Number.isFinite(e));if(e.length<2)return null;let t=P(this.hass);return{min:on(Math.min(...e),this.hass),max:`${on(Math.max(...e),this.hass)}\u00a0${t}`}}_renderBottom(e,t){let n=this._lang;return e===`waiting`?this._ctlRow(`mdi:timer-sand`,A(`card.waiting`,n)):e===`outdoor`?this._ctlRow(`mdi:eye-outline`,A(`card.measure_only`,n)):e===`sensor`?this._ctlRow(`mdi:eye-outline`,A(`card.measure_only`,n),this.climateEntityCount>0?this._setupButton():C):t?x`<rs-segmented
      .label=${A(`card.quick_label`,n,{name:this.config?.display_name||this.area.name})}
      .options=${vn(this.config,n)}
      .value=${this._pending?this._pending.value:_n(this.config?.live)}
      @value-changed=${this._onQuick}
    ></rs-segmented>`:this._ctlRow(`mdi:power-off`,A(this.climateControlActive?`card.control_off_room`:`card.control_off_global`,n))}_ctlRow(e,t,n=C){return x`<div class="ctlrow">
      <ha-icon .icon=${e} aria-hidden="true"></ha-icon><span>${t}</span>${n}
    </div>`}_setupButton(){return x`<button type="button" class="setup" @click=${this._onOpen}>
      ${A(`card.set_up`,this._lang)}
    </button>`}_renderEmpty(e){let t=this._lang;if(e===`empty`)return x`<div class="emptybody">
        <span class="emptychip" aria-hidden="true"><ha-icon icon="mdi:help"></ha-icon></span>
        <div>
          <div class="emptytitle">${A(`card.no_climate`,t)}</div>
          <div class="emptysub">${A(`card.no_climate_hint`,t)}</div>
        </div>
      </div>`;let n=this.climateEntityCount,r=this.tempSensorCount,i=`${n} ${A(n===1?`card.climate_device`:`card.climate_devices`,t)}`+(r>0?` · ${r} ${A(r===1?`card.temp_sensor`:`card.temp_sensors`,t)}`:``);return x`<div class="emptybody">
      <span class="emptychip" aria-hidden="true"><ha-icon icon="mdi:plus"></ha-icon></span>
      <div>
        <div class="emptytitle">${A(`card.not_set_up`,t)}</div>
        <div class="emptysub">${i}</div>
      </div>
      ${this._setupButton()}
    </div>`}_onOpen(e){e.ctrlKey||e.metaKey||e.shiftKey||e.button===1||(e.preventDefault(),e.stopPropagation(),this.dispatchEvent(new CustomEvent(`area-selected`,{detail:{areaId:this.area.area_id},bubbles:!0,composed:!0})))}async _onQuick(e){e.stopPropagation();let t=e.detail.value,n=this.config;if(n){this._pending={value:t,since:Date.now()},this._setError(``);try{await this.hass.callWS(yn(n,t)),this.dispatchEvent(new CustomEvent(`room-updated`,{bubbles:!0,composed:!0}))}catch(e){this._pending=null;let n=t===`schedule`?`override.error_clear`:`override.error_set`;this._setError(V(e,A(n,this._lang),this._lang))}}}_setError(e){clearTimeout(this._errorTimer),this._error=e,e&&(this._errorTimer=setTimeout(()=>{this._error=``},ru))}};R([D({attribute:!1})],iu.prototype,`hass`,void 0),R([D({attribute:!1})],iu.prototype,`area`,void 0),R([D({attribute:!1})],iu.prototype,`config`,void 0),R([D({type:Number})],iu.prototype,`climateEntityCount`,void 0),R([D({type:Number})],iu.prototype,`tempSensorCount`,void 0),R([D({type:String})],iu.prototype,`controlMode`,void 0),R([D({type:Boolean})],iu.prototype,`climateControlActive`,void 0),R([D({type:Boolean,reflect:!0})],iu.prototype,`preview`,void 0),R([O()],iu.prototype,`_pending`,void 0),R([O()],iu.prototype,`_error`,void 0),iu=R([E(`rs-room-card`)],iu),T(),k(),z();var au=class extends w{constructor(...e){super(...e),this.savings=null}static{this.styles=[L,l`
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
    `]}render(){let e=this.savings;if(!e)return C;let t=this.hass.language,n=e.lifetime_saved,r=n<-.005,i=e.projected_year,a=i!=null&&i<-.005,o=r?x`${A(`savings.cost_more_before`,t)}
          <strong>${this._money(Math.abs(n))}</strong>
          ${A(`savings.cost_more_after`,t)}`:x`${A(`savings.saved_before`,t)}
          <strong>${this._money(n)}</strong>
          ${A(`savings.saved_after`,t)}`,s=i==null?x`<p class="pending">
            ${e.tracked_days>0?A(`savings.projection_pending`,t):A(`savings.starting`,t)}
          </p>`:a?x`<p class="projection">
              ${A(`savings.next_year_cost_more_before`,t)}
              <strong>${this._money(Math.abs(i))}</strong>
              ${A(`savings.next_year_cost_more_after`,t)}
            </p>`:x`<p class="projection">
              ${A(`savings.next_year_before`,t)}
              <strong>${this._money(i)}</strong>
              ${A(`savings.next_year_after`,t)}
            </p>`;return x`<section class="hero" aria-label=${A(`savings.label`,t)}>
      <div class="icon" aria-hidden="true"><ha-icon icon="mdi:piggy-bank-outline"></ha-icon></div>
      <div class="copy">
        <p class="lead">
          <span>${o}</span>
          <rs-info-icon
            .text=${A(`savings.info`,t)}
            .label=${A(`common.learn_more`,t)}
          ></rs-info-icon>
        </p>
        ${s}
        <p class="compare">
          ${A(`savings.compare`,t,{actual:this._money(e.lifetime_actual),baseline:this._money(e.lifetime_baseline)})}
        </p>
      </div>
    </section>`}_money(e){let t=(this.savings?.currency||this.hass.config.currency||`USD`).toUpperCase(),n=Math.abs(e)>=1e3?0:2;try{return new Intl.NumberFormat(j,{style:`currency`,currency:t,currencyDisplay:`narrowSymbol`,minimumFractionDigits:n,maximumFractionDigits:n}).format(e)}catch{return`$${M(e,n,n)}`}}};R([D({attribute:!1})],au.prototype,`hass`,void 0),R([D({attribute:!1})],au.prototype,`savings`,void 0),au=R([E(`rs-savings-hero`)],au),T(),k(),z();var ou=class extends w{constructor(...e){super(...e),this.icon=``,this.tone=`default`}static{this.styles=[L,l`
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
    `]}render(){return x`<span class="pill"
      ><ha-icon .icon=${this.icon} aria-hidden="true"></ha-icon><slot></slot
    ></span>`}};R([D({type:String})],ou.prototype,`icon`,void 0),R([D({type:String,reflect:!0})],ou.prototype,`tone`,void 0),ou=R([E(`rs-pill`)],ou),T(),k(),z();var su={cheap:`settings.price_level_cheap`,normal:`settings.price_level_normal`,expensive:`settings.price_level_expensive`},cu=class extends w{constructor(...e){super(...e),this.infos=[],this.hiddenRooms=[],this.groupByFloor=!1,this.controlMode=`rhc`,this.climateControlActive=!0,this.savings=null}static{this.styles=[L,Ql]}render(){let e=this.hass.language;if(this.infos.length===0)return x`${this._renderSavings()}
        <div class="placeholder">
          <ha-icon icon="mdi:home"></ha-icon>
          <p>${A(`panel.no_areas`,e)}<br />${A(`panel.no_areas_hint`,e)}</p>
        </div>`;let t=new Set(this.hiddenRooms),n=this.infos.filter(e=>!t.has(e.area.area_id));if(n.length===0)return x`${this._renderSavings()}${this._renderPills(n)}
        <div class="placeholder">
          <ha-icon icon="mdi:eye-off-outline"></ha-icon>
          <p>${A(`panel.all_hidden`,e)}</p>
          <ha-button @click=${this._requestEdit}>${A(`panel.edit_rooms`,e)}</ha-button>
        </div>`;let r=no(n,this.hass,this.groupByFloor);return x`
      ${this._renderSavings()} ${this._renderPills(n)}
      ${r.map(e=>x`
          ${e.name?x`<h2 class="floor">${e.name} <span class="count">${e.items.length}</span></h2>`:C}
          <div class="grid">
            ${Zl(e.items,e=>e.area.area_id,e=>x`<rs-room-card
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
    `}_renderSavings(){return x`<rs-savings-hero .hass=${this.hass} .savings=${this.savings}></rs-savings-hero>`}_renderPills(e){let t=this.hass.language,n=this.summary,r=e.filter(e=>Ft(e.config)&&!e.config?.is_outdoor),i=e.filter(e=>e.config?.live?.mode===`heating`).length,a=e.filter(e=>e.config?.live?.mode===`cooling`).length,o=e.filter(e=>e.config?.live?.mold_risk_level===`warning`||e.config?.live?.mold_risk_level===`critical`).length,s=n.touLevel,c=n.vacationActive&&n.vacationUntil&&n.vacationUntil<3250368e4?new Intl.DateTimeFormat(j,{day:`numeric`,month:`short`}).format(new Date(n.vacationUntil*1e3)):null,l=[r.length?x`<rs-pill icon="mdi:home-thermometer-outline"
            >${A(`panel.pill.rooms`,t)} <b>${r.length}</b></rs-pill
          >`:C,r.length?x`<rs-pill icon="mdi:fire" .tone=${i?`heat`:`default`}
            >${A(`panel.pill.heating`,t)} <b>${i}</b></rs-pill
          >`:C,a?x`<rs-pill icon="mdi:snowflake" tone="cool"
            >${A(`panel.pill.cooling`,t)} <b>${a}</b></rs-pill
          >`:C,n.outdoorTemp==null?C:x`<rs-pill icon="mdi:thermometer"
            >${A(`panel.pill.outdoor`,t)}
            <b
              >${on(n.outdoorTemp,this.hass)}&nbsp;${P(this.hass)}</b
            ></rs-pill
          >`,s?x`<rs-pill
            icon="mdi:cash-clock"
            .tone=${s===`cheap`?`ok`:s===`expensive`?`warn`:`default`}
            >${A(`panel.pill.price`,t)}
            <b>${A(su[s],t)}</b></rs-pill
          >`:C,n.vacationActive?x`<rs-pill icon="mdi:airplane" tone="ok"
            >${c?A(`panel.pill.vacation_until`,t,{date:c}):A(`panel.stat.vacation`,t)}</rs-pill
          >`:C,n.presenceEnabled&&!n.anyoneHome?x`<rs-pill icon="mdi:home-export-outline">${A(`panel.pill.away`,t)}</rs-pill>`:C,o?x`<rs-pill icon="mdi:water-alert" tone="warn"
            ><b>${o}</b> ${A(`panel.pill.mold`,t)}</rs-pill
          >`:C].filter(e=>e!==C);return l.length?x`<div class="pills" role="list" aria-label=${A(`panel.pill.label`,t)}>
      ${l.map(e=>x`<span role="listitem">${e}</span>`)}
    </div>`:C}_requestEdit(){this.dispatchEvent(new CustomEvent(`edit-requested`,{bubbles:!0,composed:!0}))}};R([D({attribute:!1})],cu.prototype,`hass`,void 0),R([D({attribute:!1})],cu.prototype,`infos`,void 0),R([D({attribute:!1})],cu.prototype,`hiddenRooms`,void 0),R([D({type:Boolean})],cu.prototype,`groupByFloor`,void 0),R([D({type:String})],cu.prototype,`controlMode`,void 0),R([D({type:Boolean})],cu.prototype,`climateControlActive`,void 0),R([D({attribute:!1})],cu.prototype,`summary`,void 0),R([D({attribute:!1})],cu.prototype,`savings`,void 0),cu=R([E(`rs-dashboard`)],cu);var lu=5,uu=80,du=18,fu=160,pu=`button, a, input, select, textarea, rs-menu, rs-icon-button, [data-no-drag]`,mu=class{constructor(e,t){this.dragging=null,this.announcement=``,this._pending=null,this._active=null,this._preview=null,this._x=0,this._y=0,this._raf=0,this._scroller=null,this._rects=new Map,this._rectsScroll=0,this._flipBefore=null,this._refocusId=null,this._onPointerDown=e=>{if(e.button!==0||!e.isPrimary||this._active)return;let t=e.composedPath(),n=null;for(let e of t)if(e instanceof HTMLElement){if(e.hasAttribute(`data-drag-handle`)){n=e;break}if(e.matches(pu))return}if(!n||n.getAttribute(`data-drag-handle`)===`mouse`&&e.pointerType!==`mouse`)return;let r=n.closest(`[data-drag-id]`);r&&(this._pending={id:r.dataset.dragId,group:r.dataset.dragGroup??``,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,item:r},e.pointerType===`mouse`&&e.preventDefault(),window.addEventListener(`pointermove`,this._onPointerMove,!0),window.addEventListener(`pointerup`,this._onPointerUp,!0),window.addEventListener(`pointercancel`,this._onPointerCancel,!0),window.addEventListener(`keydown`,this._onDragKey,!0))},this._onPointerMove=e=>{let t=this._pending;if(!t||e.pointerId!==t.pointerId)return;if(this._x=e.clientX,this._y=e.clientY,!this._active){if(Math.hypot(e.clientX-t.startX,e.clientY-t.startY)<lu)return;this._start(t)}e.preventDefault();let n=this._root().querySelector(`[data-drag-ghost]`);n&&this._placeGhost(n),this._hitTest()},this._onPointerUp=e=>{if(!this._pending||e.pointerId!==this._pending.pointerId)return;let t=this._active;if(this._endListeners(),this._pending=null,!t)return;let n=e=>{e.stopPropagation(),e.preventDefault()};window.addEventListener(`click`,n,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener(`click`,n,!0),0),this._finish(!0)},this._onPointerCancel=e=>{this._pending&&e.pointerId===this._pending.pointerId&&this.cancel()},this._onDragKey=e=>{e.key===`Escape`&&this._active&&(e.preventDefault(),e.stopPropagation(),this.cancel())},this._autoScroll=()=>{if(!this._active)return;let e=this._scroller&&this._scroller!==document.scrollingElement?this._scroller.getBoundingClientRect():{top:0,bottom:window.innerHeight},t=0;if(this._y<e.top+uu?t=-((e.top+uu-this._y)/uu):this._y>e.bottom-uu&&(t=(this._y-(e.bottom-uu))/uu),t){let e=Math.round(Math.max(-1,Math.min(1,t))*du),n=this._scroller??document.scrollingElement;n&&(n.scrollTop+=e),this._hitTest()}this._raf=requestAnimationFrame(this._autoScroll)},this._onKeyDown=e=>{if(this._active)return;let t=e.composedPath()[0];if(!t?.hasAttribute?.(`data-drag-key`))return;let n=e.key===`ArrowUp`||e.key===`ArrowLeft`?-1:+(e.key===`ArrowDown`||e.key===`ArrowRight`);if(!n)return;let r=t.closest(`[data-drag-id]`);if(!r)return;e.preventDefault();let i=r.dataset.dragId;this.moveBy(r.dataset.dragGroup??``,i,n)&&(this._refocusId=i)},this._host=e,this._opts=t,e.addController(this)}hostConnected(){this._host.addEventListener(`pointerdown`,this._onPointerDown),this._host.addEventListener(`keydown`,this._onKeyDown)}hostDisconnected(){this._host.removeEventListener(`pointerdown`,this._onPointerDown),this._host.removeEventListener(`keydown`,this._onKeyDown),this._endListeners(),this._pending=null,this._active=null,this.dragging=null,this._preview=null}order(e,t){if(!this._active||this._active.group!==e||!this._preview)return t;let n=new Set(t),r=this._preview.filter(e=>n.has(e));return[...r,...t.filter(e=>!r.includes(e))]}isPlaceholder(e){return this.dragging?.id===e}moveBy(e,t,n){let r=this._opts.groupIds(e),i=r.indexOf(t),a=i+n;if(i===-1||a<0||a>=r.length)return!1;let o=[...r];return o.splice(i,1),o.splice(a,0,t),this.animateNextUpdate(),this._opts.onReorder(e,o,t),this._announce(t,a+1,o.length),!0}animateNextUpdate(){this._flipBefore=this._measure()}hostUpdated(){let e=this._root().querySelector(`[data-drag-ghost]`);if(e&&this._active&&this._placeGhost(e),this._active&&this._cacheRects(),this._flipBefore){let e=this._flipBefore;this._flipBefore=null,this._animateFrom(e)}if(this._refocusId){let e=this._refocusId;this._refocusId=null,this._item(e)?.querySelector(`[data-drag-key]`)?.focus(),this._item(e)?.matches(`[data-drag-key]`)&&this._item(e)?.focus()}}cancel(){this._endListeners(),this._pending=null,this._active&&this._finish(!1)}_start(e){let t=e.item.getBoundingClientRect(),n=this._opts.groupIds(e.group);this._active={id:e.id,group:e.group,original:n,offsetX:e.startX-t.left,offsetY:e.startY-t.top,width:t.width,height:t.height},this._preview=[...n],this.dragging={id:e.id,group:e.group,width:t.width,height:t.height},this._scroller=hu(this._host),this._host.requestUpdate(),this._raf=requestAnimationFrame(this._autoScroll)}_finish(e){let t=this._active,n=this._preview??t.original;cancelAnimationFrame(this._raf),this.animateNextUpdate(),this._active=null,this._preview=null,this.dragging=null;let r=n.join(`
`)!==t.original.join(`
`);e&&r&&(this._opts.onReorder(t.group,n,t.id),this._announce(t.id,n.indexOf(t.id)+1,n.length)),this._host.requestUpdate()}_hitTest(){let e=this._active;if(!e||!this._preview)return;let t=this._scrollTop()-this._rectsScroll,n=null;for(let[e,r]of this._rects){let i=r.top-t;if(this._x>=r.left&&this._x<=r.right&&this._y>=i&&this._y<=i+r.height){n=e;break}}if(!n||n===e.id)return;let r=this._preview.indexOf(e.id),i=this._preview.indexOf(n);if(r===-1||i===-1)return;let a=[...this._preview];a.splice(r,1),a.splice(i,0,e.id),this.animateNextUpdate(),this._preview=a,this._host.requestUpdate()}_endListeners(){window.removeEventListener(`pointermove`,this._onPointerMove,!0),window.removeEventListener(`pointerup`,this._onPointerUp,!0),window.removeEventListener(`pointercancel`,this._onPointerCancel,!0),window.removeEventListener(`keydown`,this._onDragKey,!0),cancelAnimationFrame(this._raf)}_root(){return this._host.renderRoot??this._host}_item(e){return this._root().querySelector(`[data-drag-id="${CSS.escape(e)}"]`)}_measure(){let e=new Map;for(let t of this._root().querySelectorAll(`[data-drag-id]`))t.closest(`[data-drag-ghost]`)||e.set(t.dataset.dragId,t.getBoundingClientRect());return e}_cacheRects(){let e=this._active;if(this._rects.clear(),e){for(let t of this._root().querySelectorAll(`[data-drag-id]`))t.closest(`[data-drag-ghost]`)||(t.dataset.dragGroup??``)!==e.group||this._rects.set(t.dataset.dragId,t.getBoundingClientRect());this._rectsScroll=this._scrollTop()}}_scrollTop(){return(this._scroller??document.scrollingElement)?.scrollTop??0}_placeGhost(e){let t=this._active;e.style.width=`${t.width}px`,e.style.height=`${t.height}px`,e.style.transform=`translate(${Math.round(this._x-t.offsetX)}px, ${Math.round(this._y-t.offsetY)}px)`}_animateFrom(e){if(!window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches)for(let t of this._root().querySelectorAll(`[data-drag-id]`)){if(t.closest(`[data-drag-ghost]`))continue;let n=t.dataset.dragId;if(this.dragging?.id===n)continue;let r=e.get(n);if(!r)continue;let i=t.getBoundingClientRect(),a=r.left-i.left,o=r.top-i.top;Math.abs(a)<1&&Math.abs(o)<1||t.animate([{transform:`translate(${a}px, ${o}px)`},{transform:`none`}],{duration:fu,easing:`ease-out`})}}_announce(e,t,n){this.announcement=this._opts.announce(e,t,n),this._host.requestUpdate()}};function hu(e){let t=e;for(;t;){if(t instanceof Element){let e=getComputedStyle(t);if(/(auto|scroll|overlay)/.test(e.overflowY)&&t.scrollHeight>t.clientHeight)return t}t=t.parentNode??(t instanceof ShadowRoot?t.host:null)}return document.scrollingElement}T(),k(),z();var gu=`(max-width: 599px)`,_u=`__none__`,vu=e=>e===null?_u:e,yu=class extends w{constructor(...e){super(...e),this.infos=[],this.hiddenRooms=[],this.groupByFloor=!1,this.controlMode=`rhc`,this.climateControlActive=!0,this._narrow=window.matchMedia(gu).matches,this._mq=window.matchMedia(gu),this._groups=[],this._drag=new mu(this,{groupIds:e=>this._groups.find(t=>vu(t.key)===e)?.items.map(e=>e.area.area_id)??[],onReorder:(e,t)=>{let n=e===_u?null:e;this._fire(`room-order-changed`,{order:ro(this._groups,n,t)})},announce:(e,t,n)=>A(`panel.edit.moved`,this.hass.language,{name:this._name(e),position:t,total:n})}),this._onMq=()=>{this._drag.cancel(),this._narrow=this._mq.matches}}static{this.styles=[L,Tn,Ql,l`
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
    `]}connectedCallback(){super.connectedCallback(),this._mq.addEventListener(`change`,this._onMq),this._narrow=this._mq.matches}disconnectedCallback(){super.disconnectedCallback(),this._mq.removeEventListener(`change`,this._onMq)}willUpdate(){this._groups=no(this.infos,this.hass,this.groupByFloor)}render(){let e=this.hass.language,t=this.infos.filter(e=>this.hiddenRooms.includes(e.area.area_id)).length,n=this._drag.dragging,r=n?this.infos.find(e=>e.area.area_id===n.id):null;return x`
      <ha-card class="intro">
        <ha-icon icon="mdi:gesture-tap-hold" aria-hidden="true"></ha-icon>
        <div class="txt">
          ${A(this._narrow?`panel.edit.intro_narrow`:`panel.edit.intro_wide`,e)}
          ${t?A(`panel.edit.hidden_count`,e,{count:t}):C}
        </div>
        ${to(this.hass)?x`<rs-list-row
                switch
                wrap
                .heading=${A(`settings.group_by_floor`,e)}
                .checked=${this.groupByFloor}
                @toggle-changed=${e=>this._fire(`group-by-floor-changed`,{value:e.detail})}
              ></rs-list-row>`:C}
      </ha-card>
      ${this._groups.map(e=>{let t=vu(e.key),n=new Map(e.items.map(e=>[e.area.area_id,e])),r=this._drag.order(t,e.items.map(e=>e.area.area_id)).map(e=>n.get(e)).filter(Boolean);return x`
          ${e.name?x`<h2 class="floor">${e.name} <span class="count">${e.items.length}</span></h2>`:C}
          <div class=${this._narrow?`egrid`:`grid`}>
            ${Zl(r,e=>e.area.area_id,(e,n)=>this._narrow?this._renderTile(e,t,n,r.length):this._renderEditCard(e,t,n,r.length))}
          </div>
        `})}
      <div class="edit-foot">
        <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
        <span>${A(`panel.edit.footer`,e)}</span>
      </div>
      <div class="sr-only" aria-live="polite">${this._drag.announcement}</div>
      ${n&&r?x`<div class="ghost" data-drag-ghost aria-hidden="true">
              ${this._narrow?this._renderTile(r,``,0,0,!0):this._renderEditCard(r,``,0,0,!0)}
            </div>`:C}
    `}_name(e){let t=this.infos.find(t=>t.area.area_id===e);return t?.config?.display_name||t?.area.name||e}_menuItems(e,t,n){let r=this.hass.language;return[{value:`earlier`,label:A(`panel.edit.move_earlier`,r),icon:`mdi:arrow-up`,disabled:t===0},{value:`later`,label:A(`panel.edit.move_later`,r),icon:`mdi:arrow-down`,disabled:t>=n-1},{value:`open`,label:A(`panel.edit.open_room`,r),icon:`mdi:arrow-right`}]}_controls(e,t,n,r){let i=this.hass.language,a=e.area.area_id,o=this._name(a),s=this.hiddenRooms.includes(a);return x`
      <rs-icon-button
        size="sm"
        .icon=${s?`mdi:eye-off-outline`:`mdi:eye-outline`}
        .label=${A(s?`panel.edit.show_room`:`panel.edit.hide_room`,i,{name:o})}
        @click=${()=>this._fire(`room-hidden-changed`,{areaId:a,hidden:!s})}
      ></rs-icon-button>
      <rs-menu
        .label=${A(`panel.edit.more`,i,{name:o})}
        .items=${this._menuItems(a,n,r)}
        @menu-select=${e=>this._onMenu(e.detail.value,t,a)}
      ></rs-menu>
    `}_renderEditCard(e,t,n,r,i=!1){let a=this.hass.language,o=e.area.area_id,s=this.hiddenRooms.includes(o),c=!i&&this._drag.isPlaceholder(o),l=this._name(o);return x`<div
      class="editwrap ${s?`hiddenroom`:``} ${c?`placeholder-slot`:``}"
      data-drag-id=${i?C:o}
      data-drag-group=${i?C:t}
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
          aria-label=${A(`panel.edit.move_handle`,a,{name:l})}
        ></button>
        ${s?x`<span class="hidtag"
                ><ha-icon icon="mdi:eye-off-outline"></ha-icon
                >${A(`panel.edit.hidden`,a)}</span
              >`:C}
        <span class="ectl">${i?C:this._controls(e,t,n,r)}</span>
      </div>
    </div>`}_renderTile(e,t,n,r,i=!1){let a=this.hass.language,o=e.area.area_id,s=this.hiddenRooms.includes(o),c=!i&&this._drag.isPlaceholder(o),l=this._name(o),u=It(e.config,e.climateEntityCount),d=u===`controlled`?zt(e.config,this.climateControlActive):null,f=e.config?.live?.current_temp,p=[];return s?p.push(A(`panel.edit.hidden`,a)):(f!=null&&p.push(`${on(f,this.hass)}\u00a0${P(this.hass)}`),d?p.push(A(d.key,a)):u===`outdoor`?p.push(A(`card.outdoor`,a)):u===`unconfigured`?p.push(A(`card.not_set_up`,a)):u===`empty`&&p.push(A(`card.no_climate`,a))),x`<div
      class="etile ${s?`hiddenroom`:``} ${c?`placeholder-slot`:``}"
      data-drag-id=${i?C:o}
      data-drag-group=${i?C:t}
    >
      <button
        type="button"
        class="handle"
        data-drag-handle
        data-drag-key
        aria-label=${A(`panel.edit.move_handle`,a,{name:l})}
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
      ${i?C:this._controls(e,t,n,r)}
    </div>`}_onMenu(e,t,n){e===`open`?this._fire(`area-selected`,{areaId:n}):this._drag.moveBy(t,n,e===`earlier`?-1:1)}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}};R([D({attribute:!1})],yu.prototype,`hass`,void 0),R([D({attribute:!1})],yu.prototype,`infos`,void 0),R([D({attribute:!1})],yu.prototype,`hiddenRooms`,void 0),R([D({type:Boolean})],yu.prototype,`groupByFloor`,void 0),R([D({type:String})],yu.prototype,`controlMode`,void 0),R([D({type:Boolean})],yu.prototype,`climateControlActive`,void 0),R([O()],yu.prototype,`_narrow`,void 0),yu=R([E(`rs-dashboard-edit`)],yu),T(),k(),z();var bu=4,xu=[0,3,6,9,12,15,18,21,24],Su=class extends w{constructor(...e){super(...e),this.week=[],this.editable=!1,this.nowDay=-1,this.nowMinute=-1,this.dayNames=[],this.dayShort=[],this.selected=null,this._preview=null,this._announce=``,this._drag=null,this._suppressClick=!1}static{this.styles=[L,Tn,l`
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
    `]}blockElement(e,t){return this.renderRoot.querySelector(`.block[data-day="${e}"][data-index="${t}"]`)}render(){let e=this.hass.language,t=this._preview??this.week,n=n=>[{value:`add`,label:A(`schedule_editor.add_block`,e),icon:`mdi:plus`},{value:`copy`,label:A(`schedule_editor.copy_day`,e),icon:`mdi:content-copy`,disabled:t[n].length===0},{value:`clear`,label:A(`schedule_editor.clear_day`,e),icon:`mdi:eraser`,disabled:t[n].length===0}],r=this.nowDay>=0&&this.nowMinute>=0,i=this.nowMinute/ar*100,a=e=>r&&Math.abs(e*60-this.nowMinute)<75;return x`
      <div class="grid ${this._drag?.moved?`dragging`:``}">
        <div class="axis" aria-hidden="true">
          ${xu.map(e=>x`<span
                class=${e===24?`last`:``}
                style="left:${e/24*100}%"
                ?hidden=${a(e)}
                >${e}</span
              >`)}
          ${r?x`<span
                  class="now-label ${this.nowMinute<45?`start`:this.nowMinute>1395?`end`:``}"
                  style="left:${i}%"
                  >${ur(this.nowMinute)}</span
                >`:C}
        </div>
        <span></span>
        ${t.map((t,a)=>{let o=a===this.nowDay;return x`
            <div class="day ${o?`today`:``}">
              <span aria-hidden="true">${this.dayShort[a]}</span>
              <span class="sr-only">${this.dayNames[a]}</span>
              ${o?x`<small>${A(`schedule_editor.today`,e)}</small>`:C}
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
              ${o&&r?x`<span class="now" style="left:${i}%"></span>`:C}
            </div>
            ${this.editable?x`<rs-menu
                    .items=${n(a)}
                    .label=${A(`schedule_editor.day_actions`,e,{day:this.dayNames[a]})}
                    @menu-select=${e=>this._fire(`day-action`,{day:a,action:e.detail.value})}
                  ></rs-menu>`:x`<span></span>`}
          `})}
      </div>
      <div class="sr-only" aria-live="polite">${this._announce}</div>
    `}_renderBlock(e,t,n){let r=this.look(e,t),i=e.end-e.start,a=i>=120?r.label:i>=60?r.short:``,o=this.selected?.day===t&&this.selected?.index===n,s=`left:${e.start/ar*100}%;width:${i/ar*100}%;--block-color:${r.color};--block-tint:${r.tint}%`;return this.editable?x`<button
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
    </button>`:x`<div
        class="block"
        style=${s}
        role="img"
        aria-label=${r.description}
        data-day=${t}
        data-index=${n}
      >
        <span class="text">${a}</span>
      </div>`}_minuteAt(e,t){let n=e.getBoundingClientRect(),r=(t-n.left)/Math.max(1,n.width);return Math.max(0,Math.min(ar,r*ar))}_onPointerDown(e){if(!this.editable||e.button!==0||this._drag)return;this._suppressClick=!1;let t=e.currentTarget,n=Number(t.dataset.day),r=e.composedPath()[0],i=r.closest(`.block`),a=this._minuteAt(t,e.clientX),o=`create`,s=-1,c=0;i&&(s=Number(i.dataset.index),c=this.week[n][s]?.start??0,o=r.dataset.edge??`move`),this._drag={mode:o,day:n,index:s,pointerId:e.pointerId,originX:e.clientX,originMinute:a,blockStart:c,track:t,moved:!1}}_onPointerMove(e){let t=this._drag;if(!t||e.pointerId!==t.pointerId||!t.moved&&Math.abs(e.clientX-t.originX)<bu)return;t.moved||=(t.track.setPointerCapture(e.pointerId),!0);let n=this._minuteAt(t.track,e.clientX),{day:r,index:i}=t,a=null;if(t.mode===`move`)a=br(this.week,r,i,gr(t.blockStart+n-t.originMinute));else if(t.mode===`start`||t.mode===`end`)a=xr(this.week,r,i,t.mode,gr(n));else{let e=Math.floor(t.originMinute/15)*15;a=Cr(this.week,r,e,gr(n))?.week??null}this._preview=a}_onPointerUp(e){let t=this._drag;if(!t||e.pointerId!==t.pointerId)return;this._drag=null;let n=this._preview;if(this._preview=null,!t.moved||(this._suppressClick=t.mode!==`create`,!n||hr(n,this.week)))return;let r=t.index;if(t.mode===`create`)r=n[t.day].findIndex(e=>!this.week[t.day].some(t=>t.start===e.start&&t.end===e.end));else{let e=n[t.day].find(e=>!this.week[t.day].some(t=>t.start===e.start&&t.end===e.end));r=e?n[t.day].indexOf(e):r}this._fire(`week-change`,{week:n,day:t.day,index:r,created:t.mode===`create`});let i=n[t.day][r];i&&(this._announce=`${this.dayNames[t.day]} ${ur(i.start)}–${ur(i.end)}`)}_onPointerCancel(){this._drag=null,this._preview=null}_onBlockClick(e,t,n){e.stopPropagation(),this._suppressClick?this._suppressClick=!1:this._fire(`block-open`,{day:t,index:n,anchor:e.currentTarget})}_onBlockKey(e,t,n){let r=this.week[t][n];if(!r)return;if(e.key===`Delete`||e.key===`Backspace`){e.preventDefault(),this._fire(`block-delete`,{day:t,index:n});return}if(e.key!==`ArrowLeft`&&e.key!==`ArrowRight`)return;e.preventDefault();let i=e.key===`ArrowRight`?15:-15,a=e.shiftKey?xr(this.week,t,n,`end`,r.end+i):br(this.week,t,n,r.start+i);if(a===this.week)return;let o=a[t][n];this._announce=`${this.dayNames[t]} ${ur(o.start)}–${ur(o.end)}`,this._fire(`week-change`,{week:a,day:t,index:n,created:!1})}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}};R([D({attribute:!1})],Su.prototype,`hass`,void 0),R([D({attribute:!1})],Su.prototype,`week`,void 0),R([D({type:Boolean})],Su.prototype,`editable`,void 0),R([D({type:Number})],Su.prototype,`nowDay`,void 0),R([D({type:Number})],Su.prototype,`nowMinute`,void 0),R([D({attribute:!1})],Su.prototype,`look`,void 0),R([D({attribute:!1})],Su.prototype,`dayNames`,void 0),R([D({attribute:!1})],Su.prototype,`dayShort`,void 0),R([D({attribute:!1})],Su.prototype,`selected`,void 0),R([O()],Su.prototype,`_preview`,void 0),R([O()],Su.prototype,`_announce`,void 0),Su=R([E(`rs-week-grid`)],Su),T(),k(),z();var Cu=class extends w{constructor(...e){super(...e),this.others=[],this.sides={heat:!0,cool:!0},this.defaults={heat:21,cool:24},this.comfortText=``,this.nextDayName=``,this.blockKey=``,this.cover=!1,this.gateOnly=!1,this._start=0,this._end=60,this._own=!1,this._heat=21,this._cool=24,this._position=0}static{this.styles=[L,ci,l`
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
    `]}willUpdate(e){e.has(`blockKey`)||e.has(`block`)&&!e.get(`block`)?this._reset():e.has(`block`)&&this.block&&(this._start=this.block.start,this._end=this.block.end)}_reset(){if(!this.block)return;this._start=this.block.start,this._end=this.block.end;let e=Ar(this.block);this._own=!jr(this.block),this._heat=e.heat??e.single??this.defaults.heat,this._cool=e.cool??e.single??this.defaults.cool,this._position=Pr(this.block)??0}render(){if(!this.block)return C;let e=this.hass.language,t=this._timeError();return x`
      <div class="times">
        <label>
          ${A(`schedule_editor.from`,e)}
          <select
            style=${`color-scheme: ${this.hass.themes?.darkMode?`dark`:`light`}`}
            aria-invalid=${t?`true`:`false`}
            @change=${e=>this._onTime(`start`,e)}
          >
            ${this._options(0,ar-15,this._start)}
          </select>
        </label>
        <label>
          ${A(`schedule_editor.to`,e)}
          <select
            style=${`color-scheme: ${this.hass.themes?.darkMode?`dark`:`light`}`}
            aria-invalid=${t?`true`:`false`}
            aria-describedby="time-error"
            @change=${e=>this._onTime(`end`,e)}
          >
            ${this._options(15,ar,this._end)}
          </select>
        </label>
      </div>
      ${t?x`<div class="error" id="time-error" role="alert">
              <span>${t}</span>
              ${this._end<this._start?x`<ha-button appearance="outlined" @click=${this._onSplit}
                      >${A(`schedule_editor.split`,e)}</ha-button
                    >`:C}
            </div>`:C}
      ${this.cover?this._renderPosition():this._renderTemperature()}
      <div class="footer">
        <ha-button variant="danger" appearance="plain" @click=${this._onDelete}>
          <ha-icon slot="start" icon="mdi:delete-outline"></ha-icon>
          ${A(`schedule_editor.delete_block`,e)}
        </ha-button>
        <ha-button @click=${this._onDone}>${A(`schedule.done`,e)}</ha-button>
      </div>
    `}_renderTemperature(){let e=this.hass.language;return x`<div class="section">
      <p class="section-title" id="temp-title">${A(`schedule_editor.temperature`,e)}</p>
      <rs-segmented
        .label=${A(`schedule_editor.temperature`,e)}
        .options=${[{value:`comfort`,label:A(`override.comfort`,e),icon:`mdi:sofa`},{value:`own`,label:A(`schedule_editor.own`,e),icon:`mdi:thermometer`}]}
        .value=${this._own?`own`:`comfort`}
        @value-changed=${this._onKind}
      ></rs-segmented>
      ${this._own?this._renderOwn():x`<p class="hint">${this._comfortHint()}</p>`}
    </div>`}_renderPosition(){let e=this.hass.language;return x`<div class="section">
      <rs-number-field
        .label=${A(`schedule_editor.cover_position`,e)}
        suffix="%"
        .min=${0}
        .max=${100}
        .step=${1}
        .value=${this._position}
        .hint=${A(this.gateOnly?`schedule_editor.cover_position_gate`:`schedule_editor.cover_position_hint`,e)}
        @value-changed=${this._onPosition}
      ></rs-number-field>
    </div>`}_renderOwn(){let e=this.hass.language,t=Zt(this.hass)?1:.5,n=Math.ceil(F(5,this.hass)),r=Math.floor(F(35,this.hass)),i=e=>`${M(e,0,1)}\u00a0${P(this.hass)}`,a=this.sides.heat&&this.sides.cool;return x`
      ${this.sides.heat?x`<div class="temp-row heat">
              <span
                ><ha-icon icon="mdi:fire" aria-hidden="true"></ha-icon>${A(a?`schedule_editor.heat_below`:`schedule_editor.target`,e)}</span
              >
              <rs-stepper
                .language=${e}
                .label=${A(a?`schedule_editor.heat_below`:`schedule_editor.target`,e)}
                .value=${this._heat}
                .min=${n}
                .max=${r}
                .step=${t}
                .display=${i(this._heat)}
                @value-changed=${e=>this._onTemp(`heat`,e.detail.value)}
              ></rs-stepper>
            </div>`:C}
      ${this.sides.cool?x`<div class="temp-row cool">
              <span
                ><ha-icon icon="mdi:snowflake" aria-hidden="true"></ha-icon>${A(a?`schedule_editor.cool_above`:`schedule_editor.target`,e)}</span
              >
              <rs-stepper
                .language=${e}
                .label=${A(a?`schedule_editor.cool_above`:`schedule_editor.target`,e)}
                .value=${this._cool}
                .min=${n}
                .max=${r}
                .step=${t}
                .display=${i(this._cool)}
                @value-changed=${e=>this._onTemp(`cool`,e.detail.value)}
              ></rs-stepper>
            </div>`:C}
    `}_comfortHint(){let e=this.hass.language;return this.comfortText?A(`schedule_editor.comfort_hint`,e,{rooms:this.comfortText}):A(`schedule_editor.comfort_hint_plain`,e)}_options(e,t,n){let r=[];for(let n=e;n<=t;n+=15)r.push(n);return r.includes(n)||r.push(n),r.sort((e,t)=>e-t),r.map(e=>x`<option value=${String(e)} ?selected=${e===n}>${ur(e)}</option>`)}_timeError(){let e=this.hass.language;if(this._end<this._start)return A(`schedule_editor.error_before_start_midnight`,e,{day:this.nextDayName});if(this._end===this._start)return A(`schedule_editor.error_empty`,e);let t=this.others.find(e=>e.start<this._end&&this._start<e.end);return t?A(`schedule_editor.error_overlap`,e,{range:`${ur(t.start)}–${ur(t.end)}`}):``}_onTime(e,t){let n=Number(t.target.value);e===`start`?this._start=n:this._end=n,this._timeError()||this._fire(`block-times`,{start:this._start,end:this._end})}_onSplit(){this._fire(`block-split`,{start:this._start,endNextDay:this._end})}_onKind(e){this._own=e.detail.value===`own`,this._fire(`block-temps`,{temps:this._own?{...this.sides.heat?{heat:this._heat}:{},...this.sides.cool?{cool:this._cool}:{}}:null})}_onTemp(e,t){let n=Nr(t,Zt(this.hass)?1:.5),r={};e===`heat`?(this._heat=r.heat=n,this.sides.cool&&this._cool<n&&(this._cool=r.cool=n)):(this._cool=r.cool=n,this.sides.heat&&this._heat>n&&(this._heat=r.heat=n)),this._fire(`block-temps`,{temps:r})}_onPosition(e){e.detail.value!=null&&(this._position=e.detail.value,this._fire(`block-position`,{position:this._position}))}_onDelete(){this._fire(`block-delete`,{})}_onDone(){this._fire(`block-done`,{})}_fire(e,t){this.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0}))}};R([D({attribute:!1})],Cu.prototype,`hass`,void 0),R([D({attribute:!1})],Cu.prototype,`block`,void 0),R([D({attribute:!1})],Cu.prototype,`others`,void 0),R([D({attribute:!1})],Cu.prototype,`sides`,void 0),R([D({attribute:!1})],Cu.prototype,`defaults`,void 0),R([D({type:String})],Cu.prototype,`comfortText`,void 0),R([D({type:String})],Cu.prototype,`nextDayName`,void 0),R([D({type:String})],Cu.prototype,`blockKey`,void 0),R([D({type:Boolean})],Cu.prototype,`cover`,void 0),R([D({type:Boolean})],Cu.prototype,`gateOnly`,void 0),R([O()],Cu.prototype,`_start`,void 0),R([O()],Cu.prototype,`_end`,void 0),R([O()],Cu.prototype,`_own`,void 0),R([O()],Cu.prototype,`_heat`,void 0),R([O()],Cu.prototype,`_cool`,void 0),R([O()],Cu.prototype,`_position`,void 0),Cu=R([E(`rs-block-form`)],Cu),T(),k(),z();var wu=800,Tu=600,Eu={heat:!0,cool:!0},Du=class extends w{constructor(...e){super(...e),this.entityId=``,this.roomId=``,this.rooms={},this.kind=``,this.scheduleOffAction=`eco`,this._loaded=null,this._loadError=``,this._missing=!1,this._week=sr(),this._savedName=``,this._name=``,this._mobile=!1,this._open=null,this._dialog=null,this._now={day:-1,minute:-1},this._saveError=``,this._conflict=!1,this._busy=!1,this._dialogError=``,this._freshRooms=null,this._savedJson=``,this._remoteSnapshot=``,this._saving=null,this._deleting=!1,this._host=null,this._loadToken=0,this._openSeq=0,this._returnFocus=null,this._focusedKey=``,this._onDocPointer=e=>{let t=this.renderRoot.querySelector(`.pop`),n=e.composedPath();if(t&&n.includes(t))return;let r=this._open?this._grid?.blockElement(this._open.day,this._open.index):null;r&&n.includes(r)||this._closeBlock(!1)},this._onViewport=e=>{let t=this.renderRoot.querySelector(`.pop`);if(!t||!this._open||e.type===`scroll`&&e.composedPath().includes(t))return;let n=this._grid?.blockElement(this._open.day,this._open.index);n&&Pn(n,t)},this._removeFromRoom=async()=>{this._busy=!0,this._dialogError=``;try{let e=await this._flush();if(e){this._dialogError=e;return}let t=(await this._fetchRooms())[this.roomId];t&&await this._dropFromRoom(t,[this._cover?`cover`:`climate`]),this._dialog=null,this._closed()}catch(e){this._dialogError=V(e,A(`error.unknown`,this.hass.language),this.hass.language)}finally{this._busy=!1}}}static{this.styles=[L,Dn,$n,l`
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
    `]}connectedCallback(){super.connectedCallback();let e=this.getRootNode();this._host=e instanceof ShadowRoot?e.host:null,this._tick(),this._clock=setInterval(()=>this._tick(),3e4),this._resize??=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0;t>0&&(this._mobile=t<=Tu)}),this._resize.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._clock&&clearInterval(this._clock),this._resize?.disconnect(),this._removePopListeners(),(this._timer||this._saving)&&this._flush().then(e=>{let t=this._host?.isConnected?this._host:document.querySelector(`home-assistant`);e&&t&&Qi(t,e,this.hass.language)})}flush(){return this._flush()}willUpdate(e){e.has(`rooms`)&&(this._freshRooms=null),(e.has(`entityId`)&&this.entityId||this._missing&&e.has(`hass`)&&this.hass.states[this.entityId])&&this._load()}updated(e){(e.has(`_open`)||e.has(`_mobile`))&&this._placePopover()}_tick(){this._now=Ur(this.hass?.config?.time_zone)}async _load(){let e=++this._loadToken;if(this._loaded=null,this._loadError=``,this._open=null,this._missing=!this.hass.states[this.entityId],!this._missing)try{this._fetchRooms().catch(()=>void 0);let t=await Xr(this.hass,this.entityId);if(e!==this._loadToken)return;this._loaded=t,this._week=t.week,this._name=t.name,this._savedName=t.name,this._savedJson=this._payloadJson(),this._remoteSnapshot=t.snapshot}catch(t){if(e!==this._loadToken)return;this._loadError=V(t,A(`error.unknown`,this.hass.language),this.hass.language)}}get _canEdit(){return!!this._loaded?.itemId&&qr(this.hass)}get _effectiveName(){return this._name.trim()||this._savedName}_payloadJson(){return JSON.stringify({name:this._effectiveName,week:mr(this._week)})}_change(e){this._week=this._cover||this._coverUsers().length?Ir(e):e,this._open&&!this._week[this._open.day]?.[this._open.index]&&this._closeBlock(),this._scheduleSave()}_scheduleSave(){this._timer&&clearTimeout(this._timer),this._timer=setTimeout(()=>void this._flush(),wu)}async _flush(){for(this._timer&&clearTimeout(this._timer),this._timer=void 0;;){if(this._saving){let e=await this._saving;if(e)return e;continue}let e=this._loaded;if(this._deleting||!e?.itemId||!this._canEdit||!this._effectiveName)return``;let t=this._payloadJson();if(t===this._savedJson)return``;this._saving=this._save(e,t).finally(()=>{this._saving=null})}}async _save(e,t){let n=this.hass.language,r=e.itemId,{name:i,week:a}=JSON.parse(t);this._status(`saving`);try{let o=await Qr(this.hass,r);if(!o)return this._missing=!0,this._status(`error`),A(`schedule_editor.not_found`,n,{entity:this.entityId});if(Zr(o)!==this._remoteSnapshot)return this._applyRemote(e,o),this._conflict=!0,this._status(`error`),A(`schedule_editor.conflict`,n);let s=await $r(this.hass,r,i,e.icon,pr(a));return this._remoteSnapshot=Zr(s??{name:i,icon:e.icon,...a}),this._savedJson=t,this._savedName=i,this._saveError=``,this._conflict=!1,this._status(`saved`),``}catch(e){return this._saveError=V(e,A(`error.unknown`,n),n),this._status(`error`),A(`schedule_editor.save_error`,n,{error:this._saveError})}}_applyRemote(e,t){this._open&&this._closeBlock(!1),this._loaded={...e,name:t.name,icon:t.icon},this._week=pr(t),this._name=t.name,this._savedName=t.name,this._savedJson=this._payloadJson(),this._remoteSnapshot=Zr(t)}_status(e){let t=this.isConnected?this:this._host;t&&B(t,e)}get _rooms(){return this._freshRooms??this.rooms}async _fetchRooms(){let e=await this.hass.callWS({type:`thermalaccountant/rooms/list`});return this._freshRooms=e.rooms,e.rooms}_roomName(e){return this._rooms[e]?.display_name||this.hass.areas?.[e]?.name||e}_uses(e){return(e??[]).some(e=>e.entity_id===this.entityId)}get _cover(){if(this.kind)return this.kind===`cover`;let e=Object.values(this._rooms),t=e.some(e=>this._uses(e.schedules));return e.some(e=>this._uses(e.cover_schedules))?!t:!t&&Lr(this._week)}_using(e){return{id:e.area_id,name:this._roomName(e.area_id),icon:this.hass.areas?.[e.area_id]?.icon||`mdi:texture-box`,mode:e.climate_mode??`auto`,config:e}}_climateUsers(e=this._rooms){return Object.values(e).filter(e=>this._uses(e.schedules)).map(e=>this._using(e))}_coverUsers(e=this._rooms){return Object.values(e).filter(e=>this._uses(e.cover_schedules)).map(e=>({...this._using(e),coverMode:(e.cover_schedules??[]).find(e=>e.entity_id===this.entityId)?.mode??`force`}))}_users(e=this._rooms){return this._cover?this._coverUsers(e):this._climateUsers(e)}_modeRooms(e){if(e.length)return e.map(e=>e.config);let t=this._rooms[this.roomId];return t?[t]:[]}_band(e,t){let n=t===`comfort`?e.comfort_heat??e.comfort_temp??21:e.eco_heat??e.eco_temp??17,r=t===`comfort`?e.comfort_cool??24:e.eco_cool??27,i=e=>on(e,this.hass,0,1),a=P(this.hass);return e.climate_mode===`heat_only`?`${i(n)}\u00a0${a}`:e.climate_mode===`cool_only`?`${i(r)}\u00a0${a}`:`${i(n)}–${i(r)}\u00a0${a}`}_bandList(e,t){return e.length===1?this._band(e[0],t):e.map(e=>`${this._roomName(e.area_id)} ${this._band(e,t)}`).join(`, `)}_dayNames(e){let t=new Intl.DateTimeFormat(j,{weekday:e,timeZone:`UTC`});return[0,1,2,3,4,5,6].map(e=>t.format(new Date(Date.UTC(2024,0,1+e))))}_temp(e){return M(e,0,1)}_tempText(e,t){let n=this.hass.language;if(jr(e))return A(`override.comfort`,n);let r=Ar(e),i=t?`\u00a0${P(this.hass)}`:`°`;if(r.heat!==void 0&&r.cool!==void 0)return`${this._temp(r.heat)}–${this._temp(r.cool)}${i}`;let a=r.heat??r.cool??r.single;return a===void 0?A(`override.comfort`,n):`${this._temp(a)}${i}`}_positionText(e){let t=this.hass.language,n=Pr(e)??0;return n<=0?A(`schedule_editor.cover_closed`,t):n>=100?A(`schedule_editor.cover_open`,t):N(n)}_coverLook(){let e=this._dayNames(`long`);return(t,n)=>{let r=Pr(t)??0,i=this._positionText(t);return{label:i,short:i,description:`${e[n]} ${ur(t.start)}–${ur(t.end)}, ${i}`,color:`var(--primary-color)`,tint:Math.round(14+(100-r)/100*30)}}}_lookFactory(e){if(this._cover)return this._coverLook();let t=e.length>0&&e.every(e=>e.climate_mode===`cool_only`),n=e[0],r=F(n?.comfort_heat??n?.comfort_temp??21,this.hass),i=F(n?.comfort_cool??24,this.hass),a=Zt(this.hass)?5/9*7:7,o=this._dayNames(`long`);return(e,n)=>{let s=Ar(e),c=jr(e),l=t?`var(--rs-cool)`:`var(--rs-heat)`,u=22;return c||(s.heat!==void 0||s.single!==void 0?u=22+((s.heat??s.single)-r)*a:s.cool!==void 0&&(l=`var(--rs-cool)`,u=22+(i-s.cool)*a)),{label:this._tempText(e,!1),short:c?``:this._tempText(e,!1),description:`${o[n]} ${ur(e.start)}–${ur(e.end)}, ${this._tempText(e,!0)}`,color:l,tint:Math.round(Math.max(10,Math.min(45,u)))}}}render(){let e=this.hass.language;if(this._missing)return x`<div class="notice" role="status">
        <ha-icon icon="mdi:calendar-remove-outline" aria-hidden="true"></ha-icon>
        <span>${A(`schedule_editor.not_found`,e,{entity:this.entityId})}</span>
      </div>`;if(this._loadError)return x`<div class="notice error" role="alert">
        <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
        <span>${A(`schedule_editor.load_error`,e,{error:this._loadError})}</span>
      </div>`;if(!this._loaded)return x`<div class="notice"><span>${A(`panel.loading`,e)}</span></div>`;let t=this._users(),n=this._modeRooms(t),r=this._lookFactory(n),i=this._canEdit;return x`
      ${this._renderNotices(t,i)} ${this._renderHead(t,i)}
      ${this._mobile?x`${this._renderLegendCard(n)}
              <div class="days">
                ${this._week.map((e,t)=>this._renderDayCard(t,r,i))}
              </div>`:this._renderWeekCard(r,n,i)}
      ${i?this._renderDeleteRow(t):C}
      ${this._renderBlockEditor(n,t)} ${this._renderDialog(t,r)}
    `}_renderNotices(e,t){let n=this.hass.language,r=e.filter(e=>e.id!==this.roomId);return x`
      ${this._loaded?.itemId?t?C:x`<div class="notice">
                <ha-icon icon="mdi:lock-outline"></ha-icon>
                <span>${A(`schedule_editor.admin_notice`,n)}</span>
              </div>`:x`<div class="notice">
              <ha-icon icon="mdi:file-code-outline"></ha-icon>
              <span>${A(`schedule_editor.yaml_notice`,n)}</span>
            </div>`}
      ${t&&this.roomId&&r.length>0?x`<div class="notice warn">
              <ha-icon icon="mdi:account-multiple-outline"></ha-icon>
              <span
                >${A(`schedule_editor.shared_notice`,n,{rooms:r.map(e=>e.name).join(`, `)})}</span
              >
            </div>`:C}
      ${this._renderMixedNotice()}
      ${this._conflict?x`<div class="notice warn" role="alert">
              <ha-icon icon="mdi:sync-alert"></ha-icon>
              <span>${A(`schedule_editor.conflict`,n)}</span>
            </div>`:C}
      ${this._saveError?x`<div class="notice error" role="alert">
              <ha-icon icon="mdi:alert-circle-outline"></ha-icon>
              <span>${A(`schedule_editor.save_error`,n,{error:this._saveError})}</span>
            </div>`:C}
    `}_renderMixedNotice(){let e=this._climateUsers(),t=this._coverUsers();return!e.length||!t.length?C:x`<div class="notice warn">
      <ha-icon icon="mdi:information-outline"></ha-icon>
      <span
        >${A(`schedule_editor.mixed_notice`,this.hass.language,{climate:e.map(e=>e.name).join(`, `),cover:t.map(e=>e.name).join(`, `)})}</span
      >
    </div>`}_renderHead(e,t){let n=this.hass.language,r=t&&!this._name.trim();return x`<ha-card class="head">
      <span class="head-icon" aria-hidden="true"
        ><ha-icon .icon=${this._loaded?.icon||`mdi:calendar-clock`}></ha-icon
      ></span>
      <div class="name">
        ${t?x`<ha-textfield
                  .label=${A(`schedule_editor.name`,n)}
                  .value=${this._name}
                  required
                  .invalid=${r}
                  autocomplete="off"
                  @input=${this._onName}
                ></ha-textfield>
                ${r?x`<div class="name-error" role="alert">
                        ${A(`schedule_editor.name_kept`,n,{name:this._savedName})}
                      </div>`:C}`:x`<div class="name-text">${this._name}</div>`}
      </div>
      <div class="meta">
        <code>${this.entityId}</code>
        <div class="users">
          ${e.length?x`<span>${A(`schedule_editor.used_by`,n)}</span> ${e.map(e=>x`<rs-pill .icon=${e.icon}
                        >${e.name}${e.coverMode?` · ${A(e.coverMode===`gate`?`covers.schedule_mode_gate`:`covers.schedule_mode_force`,n)}`:``}</rs-pill
                      >`)}`:x`<span>${A(`schedule_editor.unused`,n)}</span>`}
        </div>
      </div>
    </ha-card>`}_stripBlocks(e,t=-1,n){return x`${e.map(e=>x`<i
          style="left:${e.start/1440*100}%;width:${(e.end-e.start)/1440*100}%${n?`;--strip-color:${n(e).color}`:``}"
        ></i>`)}${t>=0?x`<i class="now" style="left:${t/1440*100}%"></i>`:C}`}_renderWeekCard(e,t,n){let r=this.hass.language;return x`<rs-list-card
      .heading=${A(`schedule_editor.week`,r)}
      .info=${n?A(`schedule_editor.keyboard_hint`,r):``}
      unclipped
    >
      <div class="card-body">
        ${n?x`<p class="hint">${A(`schedule_editor.drag_hint`,r)}</p>`:C}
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
    </rs-list-card>`}_renderLegendCard(e){return x`<rs-list-card
      ><div class="card-body">${this._renderLegend(e)}</div></rs-list-card
    >`}_renderLegend(e){let t=this.hass.language;if(this._cover)return x`<div class="legend">
        <span
          ><i class="swatch" style="--swatch:var(--primary-color);--swatch-tint:40%"></i
          ><b>${A(`schedule_editor.cover_block`,t)}</b>
          ${A(`schedule_editor.cover_block_legend`,t)}</span
        >
        <span
          ><i class="swatch" style="--swatch:var(--secondary-text-color);--swatch-tint:0%"></i
          ><b>${A(`schedule_editor.cover_no_block`,t)}</b>
          ${A(`schedule_editor.cover_no_block_legend`,t)}</span
        >
      </div>`;let n=e.length>0&&e.every(e=>e.climate_mode===`cool_only`)?`var(--rs-cool)`:`var(--rs-heat)`,r=this.scheduleOffAction===`off`,i=this._ownTempKinds();return x`<div class="legend">
      <span
        ><i class="swatch" style="--swatch:${n};--swatch-tint:22%"></i
        ><b>${A(`override.comfort`,t)}</b> ${e.length?this._bandList(e,`comfort`):``}</span
      >
      ${i.warm?x`<span
              ><i class="swatch" style="--swatch:${n};--swatch-tint:40%"></i
              ><b>${A(`schedule_editor.own_title`,t)}</b>
              ${A(`schedule_editor.own_legend`,t)}</span
            >`:C}
      ${i.cool?x`<span
              ><i class="swatch" style="--swatch:var(--rs-cool);--swatch-tint:40%"></i
              ><b>${A(`schedule_editor.own_title`,t)}</b>
              ${A(`schedule_editor.own_legend_cool`,t)}</span
            >`:C}
      <span
        ><i class="swatch" style="--swatch:var(--secondary-text-color);--swatch-tint:0%"></i
        ><b
          >${A(r?`schedule_editor.no_block_off`:`schedule_editor.no_block_eco`,t)}</b
        >
        ${!r&&e.length?this._bandList(e,`eco`):``}</span
      >
      ${this._canEdit?x`<span class="lines">${A(`schedule_editor.keys_both`,t)}</span>`:C}
    </div>`}_ownTempKinds(){let e=!1,t=!1;for(let n of this._week)for(let r of n){if(jr(r))continue;let n=Ar(r);n.heat!==void 0||n.single!==void 0?e=!0:n.cool!==void 0&&(t=!0)}return{warm:e,cool:t}}_renderDayCard(e,t,n){let r=this.hass.language,i=this._dayNames(`long`),a=this._week[e],o=e===this._now.day,s=[{value:`add`,label:A(`schedule_editor.add_block`,r),icon:`mdi:plus`},{value:`copy`,label:A(`schedule_editor.copy_day`,r),icon:`mdi:content-copy`,disabled:a.length===0},{value:`clear`,label:A(`schedule_editor.clear_day`,r),icon:`mdi:eraser`,disabled:a.length===0}];return x`<rs-list-card .heading=${i[e]}>
      ${o?x`<span slot="header-extras" class="today-chip"
              >${A(`schedule_editor.today`,r)}</span
            >`:C}
      ${n?x`<rs-menu
              slot="header-end"
              .items=${s}
              .label=${A(`schedule_editor.day_actions`,r,{day:i[e]})}
              @menu-select=${t=>this._onDayAction(e,t.detail.value)}
            ></rs-menu>`:C}
      <div class="strip day-strip" aria-hidden="true">
        ${this._stripBlocks(a,o?this._now.minute:-1,n=>t(n,e))}
      </div>
      ${a.length===0?x`<div class="empty-day">${A(`schedule_editor.empty_day`,r)}</div>`:C}
      ${a.map((r,i)=>{let a=t(r,e);return x`<rs-list-row
          ?clickable=${n}
          ?chevron=${n}
          icon=${this._cover?`mdi:blinds`:jr(r)?`mdi:sofa`:`mdi:thermometer`}
          icon-color=${a.color}
          .heading=${`${ur(r.start)}–${ur(r.end)}`}
          .value=${this._cover?this._positionText(r):this._tempText(r,!0)}
          data-day=${e}
          data-index=${i}
          @row-click=${t=>this._openBlock(e,i,t.currentTarget)}
        ></rs-list-row>`})}
      ${n?x`<rs-list-row
              clickable
              plain-icon
              variant="primary"
              icon="mdi:plus"
              .heading=${A(`schedule_editor.add_block`,r)}
              ?disabled=${!wr(a)}
              @row-click=${t=>this._addBlock(e,t.currentTarget)}
            ></rs-list-row>`:C}
    </rs-list-card>`}_renderDeleteRow(e){let t=this.hass.language,n=e.filter(e=>e.id!==this.roomId);return x`<rs-list-card>
      <rs-list-row
        clickable
        variant="danger"
        icon="mdi:delete-outline"
        .heading=${A(`schedule_editor.delete`,t)}
        .secondary=${n.length?A(`schedule_editor.delete_sub_shared`,t,{rooms:n.map(e=>e.name).join(`, `)}):A(`schedule_editor.delete_sub`,t)}
        @row-click=${()=>{this._dialogError=``,this._dialog={kind:`delete`},this._fetchRooms().catch(()=>void 0)}}
      ></rs-list-row>
    </rs-list-card>`}_renderBlockEditor(e,t){let n=this._open,r=n?this._week[n.day]?.[n.index]:void 0;if(!n||!r)return C;let i=this.hass.language,a=this._dayNames(`long`),o=e[0],s=Zt(this.hass)?1:.5,c={heat:Nr(F(o?.comfort_heat??o?.comfort_temp??21,this.hass),s),cool:Nr(F(o?.comfort_cool??24,this.hass),s)},l=e.length?this._bandList(e,`comfort`):``,u=x`<rs-block-form
      .hass=${this.hass}
      .block=${r}
      .others=${this._week[n.day].filter((e,t)=>t!==n.index)}
      .sides=${Eu}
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
    ></rs-block-form>`,d=`${ur(r.start)}–${ur(r.end)}`;return this._mobile?x`<rs-edit-dialog
        open
        sheet
        .heading=${`${a[n.day]} · ${d}`}
        @rs-dialog-closed=${()=>this._closeBlock()}
        >${u}</rs-edit-dialog
      >`:x`<div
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
          .label=${A(`common.close`,i)}
          @click=${()=>this._closeBlock()}
        ></rs-icon-button>
      </div>
      ${u}
    </div>`}_placePopover(){let e=this.renderRoot.querySelector(`.pop`);if(!e||!this._open){this._removePopListeners();return}let t=this._grid?.blockElement(this._open.day,this._open.index);if(t&&(e.style.visibility=`hidden`,Mn(e),Pn(t,e),document.addEventListener(`pointerdown`,this._onDocPointer,!0),this._popResize??=new ResizeObserver(()=>this._onViewport(new Event(`resize`))),this._popResize.disconnect(),this._popResize.observe(e),window.addEventListener(`resize`,this._onViewport),document.addEventListener(`scroll`,this._onViewport,!0),this._focusedKey!==this._open.key)){this._focusedKey=this._open.key;let t=e.querySelector(`rs-block-form`);t?.updateComplete.then(()=>t.shadowRoot?.querySelector(`select`)?.focus())}}_removePopListeners(){document.removeEventListener(`pointerdown`,this._onDocPointer,!0),this._popResize?.disconnect(),window.removeEventListener(`resize`,this._onViewport),document.removeEventListener(`scroll`,this._onViewport,!0)}_onPopKey(e){e.key===`Escape`&&(e.preventDefault(),e.stopPropagation(),this._closeBlock())}_openBlock(e,t,n){this._returnFocus=n??null,this._open={day:e,index:t,key:`${e}:${t}:${++this._openSeq}`}}_closeBlock(e=!0){let t=this._open;if(Nn(this.renderRoot.querySelector(`.pop`)),this._removePopListeners(),this._open=null,!e||!t)return;let n=this._grid?.blockElement(t.day,t.index)??(this._returnFocus?.isConnected?this._returnFocus:null);this._returnFocus=null,this.updateComplete.then(()=>n?.focus())}_onName(e){this._name=e.target.value,this._scheduleSave()}_onGridChange(e){this._open&&(this._open.day!==e.detail.day||this._open.index!==e.detail.index)&&this._closeBlock(!1),this._change(e.detail.week),e.detail.created&&this.updateComplete.then(()=>this._grid?.blockElement(e.detail.day,e.detail.index)?.focus())}_onBlockOpen(e){let{day:t,index:n,anchor:r}=e.detail;this._open?.day===t&&this._open.index===n?this._closeBlock():this._openBlock(t,n,r)}_onFormTimes(e){let t=this._open;if(!t)return;let n=Sr(this._week,t.day,t.index,e.detail.start,e.detail.end);if(!n)return;let r=n[t.day].findIndex(t=>t.start===e.detail.start&&t.end===e.detail.end);this._open={...t,index:r},this._change(n)}_onFormSplit(e){let t=this._open;if(!t)return;let n=this.hass.language,r=this._dayNames(`long`),i=Or(this._week,t.day,t.index,e.detail.start,e.detail.endNextDay);i?(this._closeBlock(),this._withUndo(A(`schedule_editor.split_done`,n,{day:r[t.day],next:r[(t.day+1)%7]}),i,[t.day,(t.day+1)%7])):this._toast(A(`schedule_editor.split_blocked`,n,{day:r[(t.day+1)%7]}))}_onFormPosition(e){let t=this._open;if(!t)return;let n=this._week[t.day][t.index];if(!n)return;let r={start:n.start,end:n.end,data:Fr(n.data,e.detail.position)};this._change(this._week.map((e,n)=>n===t.day?e.map((e,n)=>n===t.index?r:e):e))}_onFormTemps(e){let t=this._open;if(!t)return;let n=this._week[t.day][t.index];if(!n)return;let r=Mr(n.data,e.detail.temps,Eu),i={start:n.start,end:n.end};r&&(i.data=r),this._change(this._week.map((e,n)=>n===t.day?e.map((e,n)=>n===t.index?i:e):e))}_deleteBlock(e,t){let n=this._week[e]?.[t];if(!n)return;let r=this.hass.language,i=this._dayNames(`short`),a=!!this._open;this._open=null,this._removePopListeners(),this._withUndo(A(`schedule_editor.block_deleted`,r,{day:i[e],range:`${ur(n.start)}–${ur(n.end)}`}),Tr(this._week,e,t),[e]),this.updateComplete.then(()=>{let n=this._grid?.blockElement(e,Math.min(t,this._week[e].length-1))??null;n?n.focus():a&&this._returnFocus?.focus()})}_addBlock(e,t){let n=wr(this._week[e]);if(!n){this._toast(A(`schedule_editor.day_full`,this.hass.language));return}let r=Cr(this._week,e,n.start,n.end);r&&(this._change(r.week),this.updateComplete.then(()=>{let n=this._grid?.blockElement(e,r.index)??t??null;this._openBlock(e,r.index,n)}))}_onDayAction(e,t){let n=this.hass.language,r=this._dayNames(`long`);t===`add`?this._addBlock(e):t===`copy`?this._dialog={kind:`copy`,day:e,targets:[]}:t===`clear`&&this._withUndo(A(`schedule_editor.day_cleared`,n,{day:r[e]}),Er(this._week,e),[e])}_withUndo(e,t,n){let r=this._week;this._change(t);let i=this._week,a=(e,t)=>JSON.stringify(e??[])===JSON.stringify(t??[]);this._toast(e,()=>{this.isConnected&&(n.every(e=>a(this._week[e],i[e]))?this._change(this._week.map((e,t)=>n.includes(t)?r[t]:e)):this._toast(A(`schedule_editor.undo_stale`,this.hass.language)))})}_toast(e,t){Qi(this,e,this.hass.language,t)}_renderDialog(e,t){let n=this._dialog;return n?n.kind===`copy`?this._renderCopyDialog(n,t):this._renderDeleteDialog(e):C}_renderCopyDialog(e,t){let n=this.hass.language,r=this._dayNames(`long`),i=t=>{this._dialog={...e,targets:t.filter(t=>t!==e.day)}},a=(t,n)=>i(n?[...e.targets,t]:e.targets.filter(e=>e!==t)),o=e.targets.length;return x`<rs-edit-dialog
      open
      icon="mdi:content-copy"
      .heading=${A(`schedule_editor.copy_title`,n,{day:r[e.day]})}
      @rs-dialog-closed=${()=>this._dialog=null}
    >
      <div class="confirm">
        <p class="muted">${A(`schedule_editor.copy_body`,n,{day:r[e.day]})}</p>
        <div class="presets">
          <button type="button" @click=${()=>i(Hr.weekdays)}>
            ${A(`schedule_editor.weekdays`,n)}
          </button>
          <button type="button" @click=${()=>i(Hr.weekend)}>
            ${A(`schedule_editor.weekend`,n)}
          </button>
          <button type="button" @click=${()=>i(Hr.all)}>
            ${A(`schedule_editor.all_days`,n)}
          </button>
        </div>
        ${r.map((r,i)=>{let o=this._week[i];return i===e.day?x`<div class="day-check source">
              <ha-icon icon="mdi:content-copy" aria-hidden="true"></ha-icon>
              <span>${r}<small>${A(`schedule_editor.copy_source`,n)}</small></span>
              <span class="strip" aria-hidden="true"
                >${this._stripBlocks(o,-1,e=>t(e,i))}</span
              >
            </div>`:x`<label class="day-check">
            <input
              type="checkbox"
              .checked=${e.targets.includes(i)}
              @change=${e=>a(i,e.target.checked)}
            />
            <span
              >${r}<small
                >${o.length?A(o.length===1?`schedule_editor.copy_replaces_one`:`schedule_editor.copy_replaces`,n,{count:o.length}):A(`schedule_editor.empty_day`,n)}</small
              ></span
            >
            <span class="strip" aria-hidden="true"
              >${this._stripBlocks(o,-1,e=>t(e,i))}</span
            >
          </label>`})}
        <div class="actions">
          <ha-button appearance="plain" @click=${()=>this._dialog=null}
            >${A(`detail.cancel`,n)}</ha-button
          >
          <ha-button ?disabled=${o===0} @click=${()=>this._confirmCopy(e)}
            >${A(`schedule_editor.copy_confirm`,n)}</ha-button
          >
        </div>
      </div>
    </rs-edit-dialog>`}_confirmCopy(e){let t=this.hass.language,n=this._dayNames(`long`);this._dialog=null,this._withUndo(A(e.targets.length===1?`schedule_editor.copied_one`:`schedule_editor.copied`,t,{day:n[e.day],count:e.targets.length}),Dr(this._week,e.day,e.targets),e.targets)}_deleteEffects(e){let t=[],n=[],r=[],i=[];for(let a of e){let e=(this._cover?a.config.cover_schedules:a.config.schedules)??[],o=e.findIndex(e=>e.entity_id===this.entityId),s=e.filter(e=>e.entity_id!==this.entityId);if(s.length===0)t.push(a.name);else if(this._cover?a.config.cover_schedule_selector_entity:a.config.schedule_selector_entity)o<e.length-1?r.push(a.name):i.push(a.name);else if(o===0){let e=s[0].entity_id;n.push({room:a.name,name:this.hass.states[e]?.attributes?.friendly_name||e})}}return{comfort:t,next:n,shifted:r,selectorLast:i}}_renderDeleteDialog(e){let t=this.hass.language,n=e.find(e=>e.id===this.roomId),r=this._deleteEffects(e),i=e=>e.join(`, `);return x`<rs-confirm-dialog
      open
      icon="mdi:delete-outline"
      .heading=${A(`schedule_editor.delete_title`,t)}
      .message=${`${A(`schedule_editor.delete_body`,t,{name:this._name})}${e.length?` ${A(`schedule_editor.delete_body_rooms`,t,{rooms:i(e.map(e=>e.name))})}`:``}`}
      .confirmLabel=${A(`schedule_editor.delete_confirm`,t)}
      .busy=${this._busy}
      .error=${this._dialogError}
      @cancel=${()=>this._dialog=null}
      @confirm=${()=>this._delete()}
    >
      ${r.comfort.length?x`<p>
              ${A(this._cover?`schedule_editor.delete_effect_cover_none`:`schedule_editor.delete_effect_comfort`,t,{rooms:i(r.comfort)})}
            </p>`:C}
      ${r.next.map(e=>x`<p>
            ${A(`schedule_editor.delete_effect_next`,t,{room:e.room,name:e.name})}
          </p>`)}
      ${r.shifted.length?x`<p>
              ${A(`schedule_editor.delete_selector_note`,t,{rooms:i(r.shifted)})}
            </p>`:C}
      ${r.selectorLast.length?x`<p>
              ${A(this._cover?`schedule_editor.delete_selector_last_cover`:`schedule_editor.delete_selector_last`,t,{rooms:i(r.selectorLast)})}
            </p>`:C}
      ${n&&e.length>1?x`<p>
              ${A(`schedule_editor.delete_only_here_hint`,t,{room:n.name})}
            </p>`:C}
      ${n?x`<ha-button
              slot="extra"
              appearance="plain"
              ?disabled=${this._busy}
              @click=${this._removeFromRoom}
              >${A(`schedule_editor.remove_here`,t,{room:n.name})}</ha-button
            >`:C}
    </rs-confirm-dialog>`}async _dropFromRoom(e,t=[`climate`,`cover`]){let n={};t.includes(`climate`)&&this._uses(e.schedules)&&(n.schedules=(e.schedules??[]).filter(e=>e.entity_id!==this.entityId)),t.includes(`cover`)&&this._uses(e.cover_schedules)&&(n.cover_schedules=(e.cover_schedules??[]).filter(e=>e.entity_id!==this.entityId)),Object.keys(n).length&&await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:e.area_id,...n})}async _delete(){let e=this._loaded?.itemId;if(e){this._busy=!0,this._dialogError=``,this._deleting=!0,this._timer&&clearTimeout(this._timer),this._timer=void 0;try{for(;this._saving;)await this._saving;let t=await this._fetchRooms();for(let e of Object.values(t))await this._dropFromRoom(e);await ti(this.hass,e),this._savedJson=this._payloadJson(),this._dialog=null,this._closed()}catch(e){this._deleting=!1,this._scheduleSave(),this._dialogError=V(e,A(`error.unknown`,this.hass.language),this.hass.language)}finally{this._busy=!1}}}_closed(){this.dispatchEvent(new CustomEvent(`schedule-closed`,{bubbles:!0,composed:!0}))}};R([D({attribute:!1})],Du.prototype,`hass`,void 0),R([D({type:String})],Du.prototype,`entityId`,void 0),R([D({type:String})],Du.prototype,`roomId`,void 0),R([D({attribute:!1})],Du.prototype,`rooms`,void 0),R([D({type:String})],Du.prototype,`kind`,void 0),R([D({type:String})],Du.prototype,`scheduleOffAction`,void 0),R([O()],Du.prototype,`_loaded`,void 0),R([O()],Du.prototype,`_loadError`,void 0),R([O()],Du.prototype,`_missing`,void 0),R([O()],Du.prototype,`_week`,void 0),R([O()],Du.prototype,`_name`,void 0),R([O()],Du.prototype,`_mobile`,void 0),R([O()],Du.prototype,`_open`,void 0),R([O()],Du.prototype,`_dialog`,void 0),R([O()],Du.prototype,`_now`,void 0),R([O()],Du.prototype,`_saveError`,void 0),R([O()],Du.prototype,`_conflict`,void 0),R([O()],Du.prototype,`_busy`,void 0),R([O()],Du.prototype,`_dialogError`,void 0),R([ot(`rs-week-grid`)],Du.prototype,`_grid`,void 0),R([O()],Du.prototype,`_freshRooms`,void 0),Du=R([E(`rs-schedule-editor`)],Du),T(),k(),z();var Ou=class extends w{constructor(...e){super(...e),this.rooms={},this._creating=!1,this._createKind=`climate`}_items(){let e=this.hass.language,t=e=>this.rooms[e]?.display_name||this.hass.areas?.[e]?.name||e;return Object.keys(this.hass.states).filter(e=>e.startsWith(`schedule.`)).map(e=>{let n=t=>(t??[]).some(t=>t.entity_id===e),r=Object.values(this.rooms);return{entityId:e,name:this.hass.states[e].attributes?.friendly_name||e,rooms:r.filter(e=>n(e.schedules)).map(e=>t(e.area_id)),coverRooms:r.filter(e=>n(e.cover_schedules)).map(e=>t(e.area_id))}}).sort((t,n)=>t.name.localeCompare(n.name,e))}render(){let e=this.hass.language,t=this._items(),n=t.filter(e=>e.coverRooms.length&&!e.rooms.length),r=t.filter(e=>!n.includes(e));return x`
      <rs-list-card .heading=${A(`schedules.rooms_title`,e)}>
        ${r.length?r.map(e=>this._renderRow(e,!1)):x`<p class="empty">${A(`schedules.empty`,e)}</p>`}
        ${qr(this.hass)?this._renderCreate():C}
      </rs-list-card>
      ${n.length?x`<rs-list-card .heading=${A(`schedules.covers_title`,e)}>
              ${n.map(e=>this._renderRow(e,!0))}
            </rs-list-card>`:C}
      <p class="note">${A(`schedules.note`,e)}</p>
    `}_renderRow(e,t){let n=this.hass.language,r=Jn(this.rooms,e.entityId,t?`cover`:`climate`,Yn(this.rooms,this.hass.areas),n),i=this.hass.states[e.entityId]?.state===`on`;return x`<rs-list-row
      clickable
      chevron
      wrap
      icon=${t?`mdi:blinds`:`mdi:calendar-clock`}
      icon-label=${A(`detail.more_info`,n)}
      .iconColor=${i?`var(--primary-color)`:``}
      .heading=${e.name}
      .secondary=${[r||A(`schedules.unused`,n),this._stateText(e.entityId)].filter(Boolean).join(` · `)}
      @row-click=${()=>this._open(e.entityId,t?`cover`:e.rooms.length?`climate`:``)}
      @icon-click=${()=>this._moreInfo(e.entityId)}
    ></rs-list-row>`}_stateText(e){let t=this.hass.language,n=this.hass.states[e];if(!n||n.state!==`on`&&n.state!==`off`)return``;let r=n.state===`on`,i=Date.parse(String(n.attributes?.next_event??``));if(!Number.isFinite(i))return A(r?`schedules.on`:`schedules.off`,t);let a=Zo(this.hass),o=rs(i,Date.now(),a)?as(i,a):new Intl.DateTimeFormat(j,{weekday:`short`,hour:`2-digit`,minute:`2-digit`,timeZone:a}).format(i);return A(r?`schedules.on_until`:`schedules.off_until`,t,{time:o})}_renderCreate(){let e=this.hass.language;return this._creating?x`<div class="create">
      <span class="kind-label">${A(`schedules.kind_label`,e)}</span>
      <rs-segmented
        wrap
        .label=${A(`schedules.kind_label`,e)}
        .options=${[{value:`climate`,label:A(`schedules.kind_climate`,e),icon:`mdi:thermometer`},{value:`cover`,label:A(`schedules.kind_cover`,e),icon:`mdi:blinds`}]}
        .value=${this._createKind}
        @value-changed=${e=>this._createKind=e.detail.value===`cover`?`cover`:`climate`}
      ></rs-segmented>
      <rs-schedule-create
        .hass=${this.hass}
        .kind=${this._createKind}
        @create-cancelled=${()=>this._creating=!1}
        @schedule-created=${e=>{this._creating=!1,this._open(e.detail.entityId,e.detail.kind)}}
      ></rs-schedule-create>
    </div>`:x`<rs-list-row
        clickable
        plain-icon
        variant="primary"
        icon="mdi:plus"
        .heading=${A(`schedule_editor.create`,e)}
        @row-click=${()=>this._creating=!0}
      ></rs-list-row>`}_open(e,t){this.dispatchEvent(new CustomEvent(`open-schedule-editor`,{detail:{entityId:e,areaId:``,kind:t},bubbles:!0,composed:!0}))}_moreInfo(e){Kn(this,e)}static{this.styles=[L,l`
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
    `]}};R([D({attribute:!1})],Ou.prototype,`hass`,void 0),R([D({attribute:!1})],Ou.prototype,`rooms`,void 0),R([O()],Ou.prototype,`_creating`,void 0),R([O()],Ou.prototype,`_createKind`,void 0),Ou=R([E(`rs-schedule-overview`)],Ou),T(),k(),z();var ku=900,Au=new Set([`INPUT`,`TEXTAREA`,`SELECT`,`HA-SELECT`,`HA-COMBO-BOX`,`HA-ENTITY-PICKER`,`HA-TEXTFIELD`,`VAADIN-COMBO-BOX`,`VAADIN-COMBO-BOX-OVERLAY`,`MWC-LIST`,`HA-LIST-ITEM`]),$=class extends w{constructor(...e){super(...e),this.narrow=!1,this.route={path:``},this.panel={},this._activeTab=`areas`,this._rooms={},this._roomsWithoutArea=[],this._zoneGraph={},this._boundaryFlow={},this._roomsLoaded=!1,this._roomsError=``,this._selectedAreaId=null,this._scheduleEntity=null,this._scheduleRoom=``,this._scheduleKind=``,this._scheduleOffAction=`eco`,this._roomFromAnalytics=!1,this._analyticsRoom=``,this._activityRoom=``,this._vacationActive=!1,this._vacationTemp=null,this._vacationUntil=null,this._hiddenRooms=[],this._outdoorTemp=null,this._controlMode=`rhc`,this._climateControlActive=!0,this._presenceEnabled=!1,this._touEnabled=!1,this._activityEnabled=!1,this._touRules=[],this._compressorGroups=[],this._touLimits=pt,this._touExtraTiers=[],this._touTierInfo=null,this._valveProtectionEnabled=!1,this._sensorFrozenCheckEnabled=!1,this._sensorAutoCalibrateEnabled=!0,this._coilDryEnabled=!1,this._coilDryMinutes=20,this._coilDryMode=`fan_only`,this._coilDryFanMode=`low`,this._savings=null,this._anyoneHome=!0,this._presencePersons=[],this._presenceAwayAction=`eco`,this._saveStatus=`idle`,this._roomOrder=[],this._groupByFloor=!1,this._editing=!1,this._elementsLoaded=!1,this._settingsCategory=``,this._wide=window.innerWidth>=ku,this._roomsFetchId=0,this._roomsAppliedId=0,this._routeApplied=!1,this._areaInfosCache=[],this._layoutEpoch=0,this._layoutSaves=0,this._onBackFromSettingsPage=()=>{this._settingsCategory=``,this._navigateBack(`/settings`)},this._onSettingsKey=e=>{e.key===`Escape`&&!e.defaultPrevented&&this._settingsSubpage()&&(e.composedPath().some(e=>e instanceof HTMLElement&&(Au.has(e.tagName)||e.getAttribute(`role`)===`combobox`||e.getAttribute(`role`)===`listbox`))||this._onBackFromSettingsPage())},this._onBackFromSchedule=async()=>{let e=await this.renderRoot.querySelector(`rs-schedule-editor`)?.flush();e&&Qi(this,e,this.hass.language),await this._onScheduleClosed()},this._onScheduleClosed=async()=>{let e=this._scheduleRoom;await this._loadRooms(),this._scheduleEntity=null,this._scheduleRoom=``,e&&this.hass?.areas?.[e]?(this._activeTab=`areas`,this._selectedAreaId=e,this._navigateBack(`/room/${e}`)):(this._activeTab=`schedules`,this._navigateBack(`/schedules`))},this._startEditing=()=>{this._editing=!0,window.addEventListener(`keydown`,this._onEditKey)},this._stopEditing=()=>{this._editing=!1,window.removeEventListener(`keydown`,this._onEditKey)},this._onEditKey=e=>{e.key===`Escape`&&this._isEditing()&&!e.defaultPrevented&&this._stopEditing()},this._onSaveStatus=e=>{e.stopPropagation(),this._saveStatusTimeout&&clearTimeout(this._saveStatusTimeout),this._saveStatus=e.detail.status,e.detail.status===`saved`&&(this._saveStatusTimeout=setTimeout(()=>{this._saveStatus=`idle`},2e3))}}static{this.styles=[L,l`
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
    `]}connectedCallback(){super.connectedCallback(),Xa().then(()=>{this._elementsLoaded=!0}),this._loadRooms(),this._refreshInterval=setInterval(()=>this._loadRooms(),5e3),this.addEventListener(`save-status`,this._onSaveStatus),window.addEventListener(`keydown`,this._onSettingsKey),this._editing&&window.addEventListener(`keydown`,this._onEditKey),this._resizeObserver??=new ResizeObserver(e=>{let t=e[0]?.contentRect.width??0;t>0&&(this._wide=t>=ku)}),this._resizeObserver.observe(this),this._routeApplied||=(this._applyRoute(),!0),this._boundVisibilityHandler||(this._boundVisibilityHandler=()=>{document.hidden||(this.isConnected?(this._loadRooms(),this.requestUpdate()):window.location.reload())},document.addEventListener(`visibilitychange`,this._boundVisibilityHandler))}disconnectedCallback(){super.disconnectedCallback(),this._refreshInterval&&=(clearInterval(this._refreshInterval),void 0),this._saveStatusTimeout&&clearTimeout(this._saveStatusTimeout),this.removeEventListener(`save-status`,this._onSaveStatus),window.removeEventListener(`keydown`,this._onEditKey),window.removeEventListener(`keydown`,this._onSettingsKey),this._resizeObserver?.disconnect(),this._boundConnectionReady&&=(this.hass?.connection?.removeEventListener(`ready`,this._boundConnectionReady),void 0)}render(){if(!this._elementsLoaded||!this.hass)return x``;let e=this.hass.language,t=!!this._scheduleEntity,n=!!this._selectedAreaId||t,r=n?this.hass?.areas?.[this._selectedAreaId]:null,i={areas:A(`panel.tab.rooms`,e),analytics:A(`tabs.analytics`,e),activity:A(`panel.tab.activity`,e),schedules:A(`panel.tab.schedules`,e),settings:A(`panel.tab.settings`,e),map:A(`panel.tab.map`,e)};if(this._isEditing())return x`
        <div class="toolbar editing">
          <rs-icon-button
            icon="mdi:close"
            .label=${A(`panel.edit.close`,e)}
            @click=${this._stopEditing}
          ></rs-icon-button>
          <div class="title">${A(`panel.edit_rooms`,e)}</div>
          ${this._renderSaveIndicator()}
          <ha-button class="done" @click=${this._stopEditing}
            >${A(`panel.edit.done`,e)}</ha-button
          >
        </div>
        <div class="content">${this._renderTab()}</div>
      `;let a=this._settingsSubpage(),o=A(`panel.title`,e);return t?o=this.hass.states[this._scheduleEntity]?.attributes?.friendly_name||this._scheduleEntity:n?o=this._rooms[this._selectedAreaId]?.display_name||r?.name||``:a&&(o=A(so(a).title,e)),x`
      <div class="toolbar">
        ${n?x`<rs-icon-button
                icon="mdi:arrow-left"
                .label=${A(t?this._scheduleRoom?`room.back_to_room`:`schedules.back`:this._roomFromAnalytics?`room.back_to_analytics`:`room.back`,e)}
                @click=${t?this._onBackFromSchedule:this._onBackFromDetail}
              ></rs-icon-button>`:a?x`<rs-icon-button
                  icon="mdi:arrow-left"
                  .label=${A(`settings.back`,e)}
                  @click=${this._onBackFromSettingsPage}
                ></rs-icon-button>`:x`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`}
        <div class="title">${o}</div>
        ${this._renderSaveIndicator()}
        ${!n&&this._activeTab===`areas`&&this._roomsLoaded?x`<rs-icon-button
                icon="mdi:pencil"
                .label=${A(`panel.edit_rooms`,e)}
                @click=${this._startEditing}
              ></rs-icon-button>`:C}
        ${n&&!t&&this._rooms[this._selectedAreaId]?x`<rs-icon-button
                icon="mdi:chart-line"
                .label=${A(`detail.analytics`,e)}
                @click=${this._onGoToAnalytics}
              ></rs-icon-button>`:C}
        ${!n&&this._activeTab===`analytics`&&this._analyticsRoom?x`<rs-icon-button
                icon="mdi:thermometer"
                .label=${A(`detail.open_room`,e)}
                @click=${this._onGoToRoomFromAnalytics}
              ></rs-icon-button>`:C}
      </div>

      ${!n&&!a?x`
              <nav class="tabs" aria-label=${A(`panel.title`,e)}>
                ${Object.keys(i).map(e=>x`
                    <a
                      class="tab"
                      href=${e===`areas`?`/thermalaccountant`:`/thermalaccountant/${e}`}
                      aria-current=${this._activeTab===e?`page`:C}
                      @click=${t=>{t.button!==0||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||(t.preventDefault(),this._onTabClicked(e))}}
                    >
                      ${i[e]}
                    </a>
                  `)}
              </nav>
            `:C}

      <div class="content ${this._activeTab===`map`?`wide`:``}">${this._renderTab()}</div>
      <footer class="credit">${A(`panel.credit`,e)}</footer>
    `}_renderTab(){if(this._scheduleEntity&&this._roomsLoaded)return x`<rs-schedule-editor
        .hass=${this.hass}
        .entityId=${this._scheduleEntity}
        .roomId=${this._scheduleRoom}
        .kind=${this._scheduleKind}
        .rooms=${this._rooms}
        .scheduleOffAction=${this._scheduleOffAction}
        @schedule-closed=${this._onScheduleClosed}
      ></rs-schedule-editor>`;switch(this._activeTab){case`areas`:return this._renderAreas();case`analytics`:return x`<rs-analytics
          .hass=${this.hass}
          .rooms=${this._rooms}
          .initialRoom=${this._analyticsRoom}
          .controlMode=${this._controlMode}
          @room-selected=${this._onAnalyticsRoomSelected}
        ></rs-analytics>`;case`activity`:return x`<rs-activity
          .hass=${this.hass}
          .rooms=${this._rooms}
          .enabled=${this._activityEnabled}
          .initialRoom=${this._activityRoom}
          @room-selected=${this._onActivityRoomSelected}
        ></rs-activity>`;case`schedules`:return this._roomsLoaded?x`<rs-schedule-overview
              .hass=${this.hass}
              .rooms=${this._rooms}
              @open-schedule-editor=${this._onOpenScheduleEditor}
            ></rs-schedule-overview>`:this._renderAreas();case`settings`:return this._renderSettings();case`map`:return x`<rs-house-map
          .hass=${this.hass}
          .rooms=${this._rooms}
          .outdoorTemp=${this._outdoorTemp}
          .boundaryFlow=${this._boundaryFlow}
          @room-selected=${this._onMapRoomSelected}
          @room-created=${this._onMapRoomCreated}
        ></rs-house-map>`;default:return C}}_renderAreas(){if(!this._roomsLoaded&&this._roomsError){let e=this.hass.language;return x`<div class="load-error" role="alert">
        <p>${A(`panel.load_error`,e,{error:this._roomsError})}</p>
        <ha-button @click=${()=>this._loadRooms()}>${A(`common.retry`,e)}</ha-button>
      </div>`}if(!this._roomsLoaded)return x`<div class="loading">${A(`panel.loading`,this.hass.language)}</div>`;if(this._selectedAreaId){let e=this.hass?.areas?.[this._selectedAreaId];if(e){let t=this._rooms[this._selectedAreaId]??null;return x`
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
        `}this._selectedAreaId=null}let e={hass:this.hass,infos:this._areaInfosCache,hiddenRooms:this._hiddenRooms,groupByFloor:this._groupByFloor,controlMode:this._controlMode,climateControlActive:this._climateControlActive};if(this._isEditing())return x`<rs-dashboard-edit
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
      ></rs-dashboard-edit>`;let t={vacationActive:this._vacationActive,vacationUntil:this._vacationUntil,presenceEnabled:this._presenceEnabled,anyoneHome:this._anyoneHome,outdoorTemp:this._outdoorTemp,touLevel:this._touLevel()};return x`<rs-dashboard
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
    ></rs-dashboard>`}_touLevel(){let e=this._touTierInfo?.current?.tier;return e===`peak`?`expensive`:e===`mid`?`normal`:e===`off`||e===`ultra_low`?`cheap`:null}_renderSettings(){return x`<rs-settings
      .hass=${this.hass}
      .rooms=${this._rooms}
      .roomsWithoutArea=${this._roomsWithoutArea}
      .touTierInfo=${this._touTierInfo}
      .category=${this._settingsCategory}
      .wide=${this._wide}
      @settings-category-changed=${this._onSettingsCategoryChanged}
    ></rs-settings>`}_settingsSubpage(){return this._activeTab!==`settings`||this._selectedAreaId||this._wide?``:co(this._settingsCategory,this._roomsWithoutArea.length>0,!1)}_onSettingsCategoryChanged(e){this._settingsCategory=e.detail.category,this._navigate(this._settingsCategory?`/settings/${this._settingsCategory}`:`/settings`,{replace:this._wide})}_onOpenSettings(e){this._selectedAreaId=null,this._activeTab=`settings`,this._settingsCategory=e.detail.category,this._navigate(`/settings/${this._settingsCategory}`)}async _loadRooms(){if(!this.hass)return;let e=this._layoutEpoch,t=++this._roomsFetchId;try{let n=await this.hass.callWS({type:`thermalaccountant/rooms/list`});if(t<this._roomsAppliedId)return;this._roomsAppliedId=t,Ct(n.server_time),this._rooms=n.rooms,this._roomsWithoutArea=n.rooms_without_area??[],this._zoneGraph=Object.fromEntries(Object.entries(n.zone_graph?.zones??{}).map(([e,t])=>[e,t.temp]));let r={};for(let[e,t]of Object.entries(n.zone_graph?.rooms??{}))for(let n of t){if(!n.other)continue;let t={g_wk:n.g_wk,flux_w:n.flux_w??null};r[`${e}|${n.other}|${n.kind}|${n.state}`]=t,r[`${e}|${n.other}`]=t}this._boundaryFlow=r,this._vacationActive=n.vacation_active??!1,this._vacationTemp=n.vacation_temp??null,this._vacationUntil=n.vacation_until??null,e===this._layoutEpoch&&this._layoutSaves===0&&(this._hiddenRooms=n.hidden_rooms??[],this._roomOrder=n.room_order??[],this._groupByFloor=n.group_by_floor??!1),this._outdoorTemp=n.outdoor_temp??null,this._controlMode=n.control_mode??`rhc`,this._climateControlActive=n.climate_control_active??!0,this._presenceEnabled=n.presence_enabled??!1,this._touEnabled=n.tou_enabled??!1,this._activityEnabled=n.activity_log_enabled??!1,this._touRules=n.tou_rules??[],this._compressorGroups=n.compressor_groups??[],this._touLimits=n.tou_limits??pt,this._touExtraTiers=n.tou_extra_tiers??[],this._touTierInfo=n.tou_tier_info??null,this._valveProtectionEnabled=n.valve_protection_enabled??!1,this._sensorFrozenCheckEnabled=n.sensor_frozen_check_enabled??!1,this._sensorAutoCalibrateEnabled=n.sensor_auto_calibrate_enabled??!0,this._coilDryEnabled=n.coil_dry_enabled??!1,this._coilDryMinutes=n.coil_dry_minutes??20,this._coilDryMode=n.coil_dry_mode??`fan_only`,this._coilDryFanMode=n.coil_dry_fan_mode??`low`,this._anyoneHome=n.anyone_home??!0,this._presencePersons=n.presence_persons??[],this._presenceAwayAction=n.presence_away_action??`eco`,this._scheduleOffAction=n.schedule_off_action??`eco`,this._savings=n.savings??null,this._roomsLoaded=!0,this._roomsError=``}catch(e){if(console.debug(`[ThermalAccountant] loadRooms:`,e),!this._roomsLoaded){let t=this.hass.language;this._roomsError=V(e,A(`error.unknown`,t),t)}}}_onOpenScheduleEditor(e){this._scheduleEntity=e.detail.entityId,this._scheduleRoom=e.detail.areaId,this._scheduleKind=e.detail.kind??``,this._selectedAreaId=null,e.detail.areaId||(this._activeTab=`schedules`);let t=new URLSearchParams;e.detail.areaId&&t.set(`room`,e.detail.areaId),this._scheduleKind&&t.set(`kind`,this._scheduleKind);let n=t.toString();this._navigate(`/schedule/${encodeURIComponent(e.detail.entityId)}${n?`?${n}`:``}`)}_onBackFromDetail(){let e=this._selectedAreaId;this._selectedAreaId=null,this._roomFromAnalytics&&e?(this._roomFromAnalytics=!1,this._analyticsRoom=e,this._activeTab=`analytics`,this._navigateBack(`/analytics/${e}`)):this._navigateBack(``)}_onRoomDeleted(){this._selectedAreaId=null,this._navigateBack(``),this._loadRooms()}_onTabClicked(e){this._stopEditing(),this._roomFromAnalytics=!1,this._activeTab=e,this._selectedAreaId=null,this._scheduleEntity=null,this._settingsCategory=``,e===`areas`?this._navigate(``):this._navigate(`/${e}`)}_onMapRoomSelected(e){this._onAreaSelected(e)}_onMapRoomCreated(){this._loadRooms()}_onAreaSelected(e){this._stopEditing(),this._roomFromAnalytics=!1,this._selectedAreaId=e.detail.areaId,this._navigate(`/room/${e.detail.areaId}`)}_onGoToAnalytics(){this._selectedAreaId&&(this._analyticsRoom=this._selectedAreaId,this._selectedAreaId=null,this._activeTab=`analytics`,this._navigate(`/analytics/${this._analyticsRoom}`))}_onGoToRoomFromAnalytics(){this._analyticsRoom&&(this._selectedAreaId=this._analyticsRoom,this._activeTab=`areas`,this._roomFromAnalytics=!0,this._navigate(`/room/${this._analyticsRoom}`))}_onAnalyticsRoomSelected(e){this._analyticsRoom=e.detail.areaId,this._navigate(`/analytics/${e.detail.areaId}`,{replace:!0})}_onActivityRoomSelected(e){this._activityRoom=e.detail.areaId;let t=e.detail.areaId?`/activity/${e.detail.areaId}`:`/activity`;this._navigate(t,{replace:!0})}_isEditing(){return this._editing&&this._activeTab===`areas`&&!this._selectedAreaId}_onRoomOrderChanged(e){let t=this._roomOrder;this._roomOrder=e.detail.order,this._areaInfosCache=eo(this.hass,this._rooms,this._roomOrder),this._saveLayout({room_order:e.detail.order},()=>{this._roomOrder=t})}_onRoomHiddenChanged(e){let t=this._hiddenRooms,{areaId:n,hidden:r}=e.detail;this._hiddenRooms=r?[...new Set([...this._hiddenRooms,n])]:this._hiddenRooms.filter(e=>e!==n),this._saveLayout({hidden_rooms:this._hiddenRooms},()=>{this._hiddenRooms=t})}_onGroupByFloorChanged(e){let t=this._groupByFloor;this._groupByFloor=e.detail.value,this._saveLayout({group_by_floor:e.detail.value},()=>{this._groupByFloor=t})}async _saveLayout(e,t){this._layoutEpoch++,this._layoutSaves++,B(this,`saving`);try{await this.hass.callWS({type:`thermalaccountant/settings/save`,...e}),B(this,`saved`)}catch(e){console.debug(`[ThermalAccountant] save dashboard layout:`,e),t(),this._areaInfosCache=eo(this.hass,this._rooms,this._roomOrder),B(this,`error`)}finally{this._layoutSaves--,this._layoutEpoch++,this._loadRooms()}}_onRoomUpdated(){this._loadRooms()}_renderSaveIndicator(){let e=this.hass.language,t=this._saveStatus,n=t===`saving`?`mdi:content-save-outline`:t===`saved`?`mdi:check`:`mdi:alert-circle-outline`,r=A(t===`saving`?`settings.saving`:t===`saved`?`settings.saved`:`settings.error`,e);return x`<span class="save-indicator ${t}" role="status" aria-live="polite">
      ${t===`idle`?C:x`<ha-icon .icon=${n} aria-hidden="true"></ha-icon>${r}`}
    </span>`}willUpdate(e){e.has(`route`)&&this._routeApplied&&this._applyRoute(),(e.has(`_rooms`)||e.has(`hass`)||e.has(`_roomOrder`))&&(this._areaInfosCache=eo(this.hass,this._rooms,this._roomOrder))}updated(e){e.has(`hass`)&&this.hass&&!this._roomsLoaded&&!this._roomsError&&this._loadRooms(),e.has(`hass`)&&this.hass?.connection&&!this._boundConnectionReady&&(this._boundConnectionReady=()=>{this._loadRooms(),this.requestUpdate()},this.hass.connection.addEventListener(`ready`,this._boundConnectionReady))}_navigate(e,{replace:t=!1}={}){let n=`/thermalaccountant${e}`;t||n===location.pathname+location.search?history.replaceState(history.state,``,n):history.pushState({thermalaccountantFrom:location.pathname+location.search},``,n),window.dispatchEvent(new Event(`location-changed`))}_navigateBack(e){history.state?.thermalaccountantFrom===`/thermalaccountant${e}`?history.back():this._navigate(e,{replace:!0})}_applyRoute(){this._stopEditing();let e=this.route?.path??``;if(this._scheduleEntity=null,e.startsWith(`/schedule/`)){this._selectedAreaId=null,this._scheduleEntity=decodeURIComponent(e.slice(10));let t=new URLSearchParams(window.location.search);this._scheduleRoom=t.get(`room`)??``;let n=t.get(`kind`);this._scheduleKind=n===`cover`||n===`climate`?n:``,this._activeTab=this._scheduleRoom?`areas`:`schedules`}else if(e===`/schedules`)this._activeTab=`schedules`,this._selectedAreaId=null;else if(e.startsWith(`/room/`))this._activeTab=`areas`,this._selectedAreaId=decodeURIComponent(e.slice(6));else if(e.startsWith(`/analytics/`))this._activeTab=`analytics`,this._selectedAreaId=null,this._analyticsRoom=decodeURIComponent(e.slice(11));else if(e===`/analytics`)this._activeTab=`analytics`,this._selectedAreaId=null,this._analyticsRoom=``;else if(e.startsWith(`/activity/`))this._activeTab=`activity`,this._selectedAreaId=null,this._activityRoom=decodeURIComponent(e.slice(10));else if(e===`/activity`)this._activeTab=`activity`,this._selectedAreaId=null,this._activityRoom=``;else if(e===`/map`)this._activeTab=`map`,this._selectedAreaId=null;else if(e===`/settings`||e.startsWith(`/settings/`)){this._activeTab=`settings`,this._selectedAreaId=null;let t=decodeURIComponent(e.slice(10));this._settingsCategory=so(t)?t:``}else this._activeTab=`areas`,this._selectedAreaId=null}};R([D({attribute:!1})],$.prototype,`hass`,void 0),R([D({type:Boolean,reflect:!0})],$.prototype,`narrow`,void 0),R([D({type:Object})],$.prototype,`route`,void 0),R([D({type:Object})],$.prototype,`panel`,void 0),R([O()],$.prototype,`_activeTab`,void 0),R([O()],$.prototype,`_rooms`,void 0),R([O()],$.prototype,`_roomsWithoutArea`,void 0),R([O()],$.prototype,`_zoneGraph`,void 0),R([O()],$.prototype,`_boundaryFlow`,void 0),R([O()],$.prototype,`_roomsLoaded`,void 0),R([O()],$.prototype,`_roomsError`,void 0),R([O()],$.prototype,`_selectedAreaId`,void 0),R([O()],$.prototype,`_scheduleEntity`,void 0),R([O()],$.prototype,`_scheduleRoom`,void 0),R([O()],$.prototype,`_scheduleKind`,void 0),R([O()],$.prototype,`_scheduleOffAction`,void 0),R([O()],$.prototype,`_roomFromAnalytics`,void 0),R([O()],$.prototype,`_analyticsRoom`,void 0),R([O()],$.prototype,`_activityRoom`,void 0),R([O()],$.prototype,`_vacationActive`,void 0),R([O()],$.prototype,`_vacationTemp`,void 0),R([O()],$.prototype,`_vacationUntil`,void 0),R([O()],$.prototype,`_hiddenRooms`,void 0),R([O()],$.prototype,`_outdoorTemp`,void 0),R([O()],$.prototype,`_controlMode`,void 0),R([O()],$.prototype,`_climateControlActive`,void 0),R([O()],$.prototype,`_presenceEnabled`,void 0),R([O()],$.prototype,`_touEnabled`,void 0),R([O()],$.prototype,`_activityEnabled`,void 0),R([O()],$.prototype,`_touRules`,void 0),R([O()],$.prototype,`_compressorGroups`,void 0),R([O()],$.prototype,`_touLimits`,void 0),R([O()],$.prototype,`_touExtraTiers`,void 0),R([O()],$.prototype,`_touTierInfo`,void 0),R([O()],$.prototype,`_valveProtectionEnabled`,void 0),R([O()],$.prototype,`_sensorFrozenCheckEnabled`,void 0),R([O()],$.prototype,`_sensorAutoCalibrateEnabled`,void 0),R([O()],$.prototype,`_coilDryEnabled`,void 0),R([O()],$.prototype,`_coilDryMinutes`,void 0),R([O()],$.prototype,`_coilDryMode`,void 0),R([O()],$.prototype,`_coilDryFanMode`,void 0),R([O()],$.prototype,`_savings`,void 0),R([O()],$.prototype,`_anyoneHome`,void 0),R([O()],$.prototype,`_presencePersons`,void 0),R([O()],$.prototype,`_presenceAwayAction`,void 0),R([O()],$.prototype,`_saveStatus`,void 0),R([O()],$.prototype,`_roomOrder`,void 0),R([O()],$.prototype,`_groupByFloor`,void 0),R([O()],$.prototype,`_editing`,void 0),R([O()],$.prototype,`_elementsLoaded`,void 0),R([O()],$.prototype,`_settingsCategory`,void 0),R([O()],$.prototype,`_wide`,void 0),$=R([E(`thermalaccountant-panel`)],$)})();