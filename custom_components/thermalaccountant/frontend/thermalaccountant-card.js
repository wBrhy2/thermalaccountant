(function(){var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:ee,getOwnPropertySymbols:te,getPrototypeOf:ne}=Object,f=globalThis,re=f.trustedTypes,ie=re?re.emptyScript:``,ae=f.reactiveElementPolyfillSupport,p=(e,t)=>e,m={toAttribute(e,t){switch(t){case Boolean:e=e?ie:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},oe=(e,t)=>!l(e,t),se={attribute:!0,type:String,converter:m,reflect:!1,useDefault:!1,hasChanged:oe};Symbol.metadata??=Symbol(`metadata`),f.litPropertyMetadata??=new WeakMap;var h=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??se}static _$Ei(){if(this.hasOwnProperty(p(`elementProperties`)))return;let e=ne(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(p(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(p(`properties`))){let e=this.properties,t=[...ee(e),...te(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?m:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?m:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??oe)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};h.elementStyles=[],h.shadowRootOptions={mode:`open`},h[p(`elementProperties`)]=new Map,h[p(`finalized`)]=new Map,ae?.({ReactiveElement:h}),(f.reactiveElementVersions??=[]).push(`2.1.2`);var g=globalThis,ce=e=>e,_=g.trustedTypes,le=_?_.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,ue=`$lit$`,v=`lit$${Math.random().toFixed(9).slice(2)}$`,de=`?`+v,fe=`<${de}>`,y=document,b=()=>y.createComment(``),x=e=>e===null||typeof e!=`object`&&typeof e!=`function`,S=Array.isArray,pe=e=>S(e)||typeof e?.[Symbol.iterator]==`function`,me=`[ 	
\f\r]`,C=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,he=/-->/g,ge=/>/g,w=RegExp(`>|${me}(?:([^\\s"'>=/]+)(${me}*=${me}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,`g`),_e=/'/g,ve=/"/g,ye=/^(?:script|style|textarea|title)$/i,T=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),E=Symbol.for(`lit-noChange`),D=Symbol.for(`lit-nothing`),be=new WeakMap,O=y.createTreeWalker(y,129);function xe(e,t){if(!S(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return le===void 0?t:le.createHTML(t)}var Se=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=C;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,c=o.exec(n),c!==null);)u=o.lastIndex,o===C?c[1]===`!--`?o=he:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=w):(ye.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=w):o=ge:o===w?c[0]===`>`?(o=i??C,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?w:c[3]===`"`?ve:_e):o===ve||o===_e?o=w:o===he||o===ge?o=C:(o=w,i=void 0);let d=o===w&&e[t+1].startsWith(`/>`)?` `:``;a+=o===C?n+fe:l>=0?(r.push(s),n.slice(0,l)+ue+n.slice(l)+v+d):n+v+(l===-2?t:d)}return[xe(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},Ce=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=Se(t,n);if(this.el=e.createElement(l,r),O.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=O.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(ue)){let t=u[o++],n=i.getAttribute(e).split(v),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?Ee:r[1]===`?`?De:r[1]===`@`?Oe:A}),i.removeAttribute(e)}else e.startsWith(v)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(ye.test(i.tagName)){let e=i.textContent.split(v),t=e.length-1;if(t>0){i.textContent=_?_.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],b()),O.nextNode(),c.push({type:2,index:++a});i.append(e[t],b())}}}else if(i.nodeType===8){if(i.data===de)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(v,e+1))!==-1;)c.push({type:7,index:a}),e+=v.length-1}}a++}}static createElement(e,t){let n=y.createElement(`template`);return n.innerHTML=e,n}};function k(e,t,n=e,r){if(t===E)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=x(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e),i._$AT(e,n,r)),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=k(e,i._$AS(e,t.values),i,r)),t}var we=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??y).importNode(t,!0);O.currentNode=r;let i=O.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new Te(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new ke(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=O.nextNode(),a++)}return O.currentNode=y,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},Te=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=D,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=k(this,e,t),x(e)?e===D||e==null||e===``?(this._$AH!==D&&this._$AR(),this._$AH=D):e!==this._$AH&&e!==E&&this._(e):e._$litType$===void 0?e.nodeType===void 0?pe(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==D&&x(this._$AH)?this._$AA.nextSibling.data=e:this.T(y.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=Ce.createElement(xe(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new we(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=be.get(e.strings);return t===void 0&&be.set(e.strings,t=new Ce(e)),t}k(t){S(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(b()),this.O(b()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ce(e).nextSibling;ce(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},A=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=D,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=D}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=k(this,e,t,0),a=!x(e)||e!==this._$AH&&e!==E,a&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)s=k(this,r[n+o],t,o),s===E&&(s=this._$AH[o]),a||=!x(s)||s!==this._$AH[o],s===D?e=D:e!==D&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===D?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},Ee=class extends A{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===D?void 0:e}},De=class extends A{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==D)}},Oe=class extends A{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=k(this,e,t,0)??D)===E)return;let n=this._$AH,r=e===D&&n!==D||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==D&&(n===D||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ke=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){k(this,e)}},Ae=g.litHtmlPolyfillSupport;Ae?.(Ce,Te),(g.litHtmlVersions??=[]).push(`3.3.2`);var je=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new Te(t.insertBefore(b(),e),e,void 0,n??{})}return i._$AI(e),i},j=globalThis,M=class extends h{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=je(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return E}};M._$litElement$=!0,M.finalized=!0,j.litElementHydrateSupport?.({LitElement:M});var Me=j.litElementPolyfillSupport;Me?.({LitElement:M}),(j.litElementVersions??=[]).push(`4.2.2`);var Ne={attribute:!0,type:String,converter:m,reflect:!1,hasChanged:oe},Pe=(e=Ne,t,n)=>{let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function Fe(e){return(t,n)=>typeof n==`object`?Pe(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}function N(e){return Fe({...e,state:!0,attribute:!1})}var P={en:{"room.climate_control_toggle":`Climate control`,"override.comfort":`Comfort`,"override.eco":`Eco`,"override.custom":`Custom`,"override.target":`Target`,"override.heat_to":`Heat to`,"override.cool_above":`Cool above`,"override.invalid_band":`Cooling target must be at or above the heating target`,"override.error_set":`Failed to change the temperature`,"override.error_clear":`Failed to end the temporary temperature`,"hero.target":`Target`,"hero.remaining":`{time} remaining`,"hero.heat_source_primary":`Heating with: radiators`,"hero.heat_source_secondary":`Heating with: AC`,"hero.heat_source_both":`Heating with: radiators and AC`,"hero.permanent":`Permanent`,"hero.waiting":`Waiting for readings…`,"hero.not_configured":`Not configured yet`,"hero.rhc_learning_paused":`Learning paused`,"hero.rhc_learning_paused.outdoor_unavailable":`To learn, ThermalAccountant needs an outdoor temperature. The outdoor sensor reports nothing right now and no weather forecast is set. Set up one of them under Settings › Sensors & data sources.`,"hero.compressor_protection_min_off":`Compressor protection: minimum off time`,"hero.compressor_protection_min_run":`Compressor protection: minimum run time`,"hero.compressor_protection_info":`This room shares an outdoor unit with other rooms. So the compressor does not keep switching on and off, it has to run for a minimum time and then stay off for a minimum time. Until then this device does not switch.`,"hero.coil_dry":`Drying ({time})`,"hero.coil_dry_drain":`Draining ({time})`,"hero.coil_dry_info":`The AC is drying its evaporator and switches off afterwards. If the room needs cooling, it stops at once.`,"card.target":`Target`,"card.waiting":`Waiting for readings…`,"card.humidity":`{value} humidity`,"card.thermostat":`Thermostat`,"card.ac":`AC`,"card.climate_device":`device`,"card.climate_devices":`devices`,"card.temp_sensor":`temperature sensor`,"card.temp_sensors":`temperature sensors`,"card.no_climate":`No device to heat or cool`,"card.outdoor":`Outdoor`,"card.rhc_active":`RHC active`,"card.rhc_learning":`RHC learning`,"card.compressor_min_run":`Min run {time}`,"card.compressor_min_off":`Min off {time}`,"card.not_controlled":`Not controlled by ThermalAccountant`,"mode.auto":`Auto`,"mode.auto_desc":`Heats or cools, depending on where the room is against its target`,"mode.auto_desc_heat":`Heats when the room is too cold. Cooling needs an AC`,"mode.auto_desc_cool":`Cools when the room is too warm. No device here can heat`,"mode.heat_only":`Heat Only`,"mode.heat_only_desc":`Heats only. Next to thermostats the AC heats only with "Choose heat source" on`,"mode.heat_only_desc_plain":`Heats only, never cools`,"mode.cool_only":`Cool Only`,"mode.cool_only_desc":`Cools with the AC only, thermostats stay off`,"mode.cool_only_desc_plain":`Cools only, never heats`,"mode.fan_only":`Fan Only`,"mode.fan_only_desc":`No heating or cooling; the ACs just circulate air`,"mode.dry":`Dry`,"mode.dry_desc":`No ThermalAccountant heating or cooling; the ACs run their dry mode`,"mode.device_auto":`Device Auto`,"mode.device_auto_desc":`No ThermalAccountant control; the ACs run their own automatic mode`,"mode.off":`Off`,"mode.off_desc":`Devices switched off; picking another mode turns control back on`,"mode.unsupported":`No device in this room can do this. Pick another mode.`,"mode.heating":`Heating`,"mode.cooling":`Cooling`,"mode.idle":`Standby`,"hero.window_open":`Window open, paused`,"card.window_open":`Window open`,"card.presence_away":`Away`,"card.mold_warning":`Mold risk`,"card.mold_critical":`Mold danger`,"card.mold_prevention":`Mold prevention +{delta}`,"roomcard.name":`ThermalAccountant room`,"roomcard.description":`Room status, quick choice for a temporary temperature, mode and comfort/eco values.`,"roomcard.no_area":`Choose a room in the card settings.`,"roomcard.loading":`Loading…`,"roomcard.unknown_room":`This room has no devices set up in ThermalAccountant.`,"roomcard.open_room":`Open in ThermalAccountant`,"roomcard.mode":`Mode`,"roomcard.temperatures":`Temperatures`,"roomcard.lower":`Lower {name}`,"roomcard.raise":`Raise {name}`,"roomcard.error_save":`Saving failed`,"roomcard.editor.area":`Room`,"roomcard.editor.hide_override":`Hide “Change the temperature for a while”`,"roomcard.editor.hide_mode":`Hide mode (auto, heat only, cool only)`,"roomcard.editor.hide_climate_control":`Hide climate control switch`,"roomcard.editor.hide_temperatures":`Hide comfort and eco temperatures`,"roomcard.paused":`paused`,"roomcard.editor.compact":`Compact layout`,"hero.price_charging":`Electricity cheap: target {value} to store heat`,"hero.price_coasting":`Electricity expensive: target {value} to save`,"hero.price_precooling":`Electricity cheap: target {value} to pre-cool`,"hero.control_off":`Climate control off`,"hero.price_mode_hold":`Price rule: {mode}`,"hero.price_mode_hold_detail":`The room waits in this mode until the rule window ends`,"card.state.heating":`Heating`,"card.state.cooling":`Cooling`,"card.state.paused":`Paused`,"card.state.off":`Off`,"card.hint.not_controlled":`Not controlled`,"card.hint.manual_hold":`In use — left as set on the device`,"card.hint.override_until":`{type} until {time}`,"card.hint.override_permanent":`{type} · permanent`,"card.hint.override_paused":`{type} paused while away`,"card.hint.vacant":`Room empty`,"card.hint.price_cheap":`Power cheap {delta}`,"card.hint.price_expensive":`Power expensive {delta}`,"card.hint.preheat":`Heating ahead for {temp} from {time}`,"card.hint.precool":`Cooling ahead for {temp} from {time}`,"card.hint.setback":`Setback, stays on`,"card.hint.setback_until":`Setback, off in {time} without demand`,"hero.setback_info":`The room needs no heating or cooling right now. Devices with the idle action "Setback" stay on in their mode with a lowered setpoint, so they can pick up again quickly. With "Turn off after an hour without demand" they switch off once the hour is over and ThermalAccountant does not need them in the next hour either.`,"card.control_off_global":`Climate control is off for all rooms`,"card.control_off_room":`Climate control is off for this room`,"card.measure_only":`Measuring only, no control`,"card.no_climate_hint":`Assign a thermostat or AC to this area in Home Assistant`,"card.not_set_up":`Not set up yet`,"card.set_up":`Set up`,"card.quick.schedule":`Schedule`,"card.quick.normal":`Normal`,"card.quick_label":`Quick choice for {name}`,"card.range_recent":`Last 6 h: {min} – {max}`,"detail.override.label":`Change the temperature for a while`,"detail.override.duration":`For how long?`,"duration.minutes":`{n} min`,"duration.hours":`{n} h`,"duration.hours_minutes":`{h} h {m} min`,"error.connection_lost":`No connection to Home Assistant. Try again once it is back.`,"error.unknown":`Unknown error`,"error.timeout":`Home Assistant did not answer in time. Try again.`,"error.unauthorized":`Only administrators can change this.`,"error.not_found":`This no longer exists. Reload the page.`,"error.invalid_format":`A value is out of its allowed range and was not saved.`,"error.no_coordinator":`ThermalAccountant is still starting. Try again in a moment.`,"error.no_model":`This room has no learned model yet.`,"error.invalid_entity":`ThermalAccountant's own entities cannot be used as a device or sensor.`,"error.duplicate_entity":`A device is listed twice.`,"error.duplicate_group_id":`Two compressor groups have the same ID.`,"error.invalid_member":`Only climate entities can be group members.`,"error.duplicate_member":`A device can only be in one compressor group.`,"error.invalid_master_entity":`The main device must be a climate entity.`,"error.master_in_members":`The main device cannot also be a member of its group.`,"error.master_is_other_member":`The main device is a member of another group.`,"error.duplicate_master":`A main device can only belong to one group.`,"error.invalid_action_script":`The action must be a script entity.`,"error.schedule_no_entity":`The schedule was created, but Home Assistant has not listed it yet. Reload the page.`,"card.hint.air_co2":`CO₂ {value} ppm, air the room`,"card.hint.air_co2_venting":`CO₂ {value} ppm, ventilation on`,"card.hint.air_bad":`Poor air quality, air the room`,"card.hint.air_venting":`Poor air quality, ventilation on`,"error.revision_conflict":`The map was changed elsewhere since you loaded it. Reload it before saving - your unsaved edits stay on screen until then.`,"error.invalid_map":`The map could not be saved because an entry is invalid. Check the drawing and try again.`}};function F(){return document.querySelector(`home-assistant`)?.hass?.language??navigator.language??`en`}function I(e,t,n){let r=(P[t]??P[t.split(`-`)[0]]??P.en)[e]??P.en[e]??e;if(n)for(let[e,t]of Object.entries(n))r=r.replaceAll(`{${e}}`,String(t));return r}var Ie={3:`error.connection_lost`,timeout:`error.timeout`,unauthorized:`error.unauthorized`,not_found:`error.not_found`,invalid_format:`error.invalid_format`,no_coordinator:`error.no_coordinator`,no_model:`error.no_model`,invalid_entity:`error.invalid_entity`,duplicate_entity:`error.duplicate_entity`,duplicate_group_id:`error.duplicate_group_id`,invalid_member:`error.invalid_member`,duplicate_member:`error.duplicate_member`,invalid_master_entity:`error.invalid_master_entity`,master_in_members:`error.master_in_members`,master_is_other_member:`error.master_is_other_member`,duplicate_master:`error.duplicate_master`,invalid_action_script:`error.invalid_action_script`,schedule_no_entity:`error.schedule_no_entity`,revision_conflict:`error.revision_conflict`,invalid_map:`error.invalid_map`};function Le(e,t,n){if(e===3)return I(`error.connection_lost`,n);let r=e??{},i=r.code??r.error?.code,a=i===void 0?void 0:Ie[String(i)];if(a)return I(a,n);let o=r.message??r.error?.message;return typeof o==`string`&&o?o:t}function Re(e,t){let n=(e,n)=>{let r=t.states[e]?.attributes?.hvac_modes;return!Array.isArray(r)||r.some(e=>n.includes(e))},r=e.filter(e=>e.type===`trv`),i=e.filter(e=>e.type===`ac`);return{heat:r.length>0||i.some(e=>n(e.entity_id,[`heat`,`heat_cool`,`auto`])),cool:i.some(e=>n(e.entity_id,[`cool`,`heat_cool`,`auto`])),mixed:r.length>0&&i.length>0,fan:i.some(e=>n(e.entity_id,[`fan_only`])),dry:i.some(e=>n(e.entity_id,[`dry`])),auto:i.some(e=>n(e.entity_id,[`auto`]))}}function ze(e,t,n){if(t.length===0||e===`auto`)return!0;switch(e){case`heat_only`:return n.heat;case`cool_only`:return n.cool;case`off`:return!0;case`fan_only`:return n.fan;case`dry`:return n.dry;case`device_auto`:return n.auto;default:return!1}}var L=`en-GB`,Be=0;function Ve(e){typeof e==`number`&&Number.isFinite(e)&&(Be=e*1e3-Date.now())}function R(){return Date.now()+Be}function He(e,t=0,n=t){return new Intl.NumberFormat(L,{minimumFractionDigits:t,maximumFractionDigits:n}).format(e)}function z(e){return new Intl.NumberFormat(L,{style:`percent`,maximumFractionDigits:0}).format(e/100)}var Ue=`\xA0`;function B(e,t=0){return new Intl.NumberFormat(L,{maximumFractionDigits:t}).format(e)}function We(e){return e.replace(/ /g,Ue)}function V(e,t){let n=Math.max(0,Math.round(e)),r=Math.floor(n/60),i=n%60;return We(r===0?I(`duration.minutes`,t,{n:B(i)}):i===0?I(`duration.hours`,t,{n:B(r)}):I(`duration.hours_minutes`,t,{h:B(r),m:B(i)}))}function Ge(e,t){return e>0&&e<1?V(e*60,t):We(I(`duration.hours`,t,{n:B(e,1)}))}function Ke(e,t,n=R()/1e3){let r=e-n;return r>0?V(Math.ceil(r/60),t):``}function qe(e){switch(e){case`heating`:return`mode-heating`;case`cooling`:return`mode-cooling`;case`idle`:return`mode-idle`;default:return`mode-other`}}function Je(e){return e==null?1:Math.max(1,Math.ceil((e*1e3-R())/6e4))}function Ye(e){return(e?.devices?.length??0)>0||(e?.thermostats?.length??0)>0||(e?.acs?.length??0)>0}function Xe(e,t){let n=e?.live,r=!!n&&(n.current_temp!==null||n.current_humidity!==null);return e?.is_outdoor?r?`outdoor`:t>0?`unconfigured`:`empty`:e&&Ye(e)?n?`controlled`:`waiting`:r?`sensor`:t>0?`unconfigured`:`empty`}function Ze(e,t){return t&&e?.climate_control_enabled!==!1}function Qe(e,t){let n=e.live;if(!Ze(e,t))return{key:`card.state.off`,icon:`mdi:power-off`,tone:`off`,power:null};if(n?.window_open)return{key:`card.state.paused`,icon:`mdi:pause-circle-outline`,tone:`paused`,power:null};let r=n?.heating_power??0,i=r>0&&r<100?Math.round(r):null;if(n?.mode===`heating`)return{key:`card.state.heating`,icon:`mdi:fire`,tone:`heat`,power:i};if(n?.mode===`cooling`)return{key:`card.state.cooling`,icon:`mdi:snowflake`,tone:`cool`,power:i};let a=n?.parked_mode??n?.tou_hold;return a===`fan_only`?{key:`mode.fan_only`,icon:`mdi:fan`,tone:`idle`,power:null}:a===`dry`?{key:`mode.dry`,icon:`mdi:water-percent`,tone:`idle`,power:null}:a===`device_auto`?{key:`mode.device_auto`,icon:`mdi:auto-mode`,tone:`idle`,power:null}:a===`off`?{key:`mode.off`,icon:`mdi:power`,tone:`off`,power:null}:{key:`mode.idle`,icon:`mdi:circle-small`,tone:`idle`,power:null}}function $e(e,t=Date.now()){let n=new Date(e*1e3),r=new Date(t).toDateString()===n.toDateString();return new Intl.DateTimeFormat(L,{...r?{}:{weekday:`short`},hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).format(n)}function et(e,t){if(!e.setback?.devices.length||e.mode!==`idle`)return null;let n=e.setback.until;return{id:`setback`,icon:`mdi:thermometer-chevron-down`,severity:`info`,...n!=null&&n*1e3>R()?{key:`card.hint.setback_until`,params:{time:V(Je(n),t)}}:{key:`card.hint.setback`}}}function tt(e,t){return I(e.key,t,e.params)}function nt(e,t){let n=rt(e),r=n?t?.[n]?.attributes?.next_event:void 0;if(typeof r!=`string`)return null;let i=Date.parse(r);return Number.isFinite(i)?i/1e3:null}function rt(e){let t=(e?.schedules??[]).filter(e=>!!e.entity_id);return t.length?(t[e?.live?.active_schedule_index??-1]??t[0]).entity_id:null}var it=o`
  .mode-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 500;
    padding: 4px 14px;
    border-radius: 16px;
  }

  .mode-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .mode-heating {
    color: var(--rs-heat-text);
    background: color-mix(in srgb, var(--rs-heat) 12%, transparent);
  }
  .mode-heating .mode-dot {
    background: var(--rs-heat);
  }

  .mode-cooling {
    color: var(--rs-cool-text);
    background: color-mix(in srgb, var(--rs-cool) 12%, transparent);
  }
  .mode-cooling .mode-dot {
    background: var(--rs-cool);
  }

  .mode-idle {
    color: var(--secondary-text-color, #757575);
    background: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
  }
  .mode-idle .mode-dot {
    background: var(--disabled-text-color, #bdbdbd);
  }

  .mode-other {
    color: var(--secondary-text-color);
    background: color-mix(in srgb, var(--secondary-text-color) 5%, transparent);
  }
  .mode-other .mode-dot {
    background: var(--secondary-text-color);
  }
`,at=o`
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
`;o`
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
`,o`
  .rs-alert {
    margin: 0 0 var(--rs-space-4);
    padding: var(--rs-space-2) var(--rs-space-3);
    border-radius: var(--rs-radius-sm);
    background: color-mix(in srgb, var(--rs-err) 12%, transparent);
    color: var(--rs-err-text);
    font-size: var(--rs-font-md);
    line-height: 1.4;
  }
`;function H(e){return e.config?.unit_system?.temperature===`°F`}function ot(e){return H(e)?`°F`:`°C`}function st(e){return e?.current_temp_smoothed??e?.current_temp??null}function ct(e,t){return H(t)?e*9/5+32:e}function lt(e,t){return H(t)?(e-32)*5/9:e}function U(e,t,n=1,r=n){return He(ct(e,t),n,r)}function ut(e,t,n,r){let i,a;return e===`boost`?(i=n.comfortHeat,a=n.comfortCool):e===`eco`?(i=n.ecoHeat,a=n.ecoCool):(i=r.heat,a=r.cool),t===`heat_only`&&(a=null),t===`cool_only`&&(i=null),{heat:i,cool:a}}function dt(e,t){return e!=null&&t!=null&&t<e}function ft(e,t,n,r,i,a=!1){let o={type:`thermalaccountant/override/set`,area_id:e,override_type:t,duration:n};return a&&(o.until_schedule_change=!0),t===`custom`&&(r!==`cool_only`&&(o.heat=i.heat),r!==`heat_only`&&(o.cool=i.cool)),o}function pt(e,t){let n=(e?.schedules??[]).some(e=>!!e.entity_id);return[{value:`schedule`,label:I(n?`card.quick.schedule`:`card.quick.normal`,t),icon:n?`mdi:calendar-clock`:`mdi:home-thermometer-outline`},{value:`comfort`,label:I(`override.comfort`,t),icon:`mdi:sofa`},{value:`eco`,label:I(`override.eco`,t),icon:`mdi:leaf`}]}function mt(e,t){return t===`schedule`?{type:`thermalaccountant/override/clear`,area_id:e.area_id}:ht(e.area_id,t===`comfort`?`boost`:`eco`,e.device_override_hold_minutes,e.climate_mode??`auto`,{heat:0,cool:0})}function ht(e,t,n,r,i){return n!=null&&n>=0?ft(e,t,n/60,r,i):ft(e,t,4,r,i,!0)}function gt(e,t,n){return e!=null&&e>=0?e===0?null:n+e*60:t!=null&&t>n?t:n+14400}var _t=1e4,W=new Set,G=null,K,q=null,J=null,Y=``;function vt(e){let t=!G;G=e,t&&W.size&&X()}function yt(e){return W.add(e),(J||Y)&&e(J,Y),W.size===1&&xt(),()=>{W.delete(e),W.size||St()}}function X(e=!1){return G?q?e?q.then(()=>X(!0)):q:(q=G.callWS({type:`thermalaccountant/rooms/list`}).then(e=>{Ve(e.server_time),J={rooms:e.rooms??{},climate_control_active:e.climate_control_active??!0},Y=``}).catch(e=>{Y=e instanceof Error?e.message:String(e?.message??e)}).finally(()=>{q=null;for(let e of W)e(J,Y)}),q):Promise.resolve()}function bt(){document.hidden||X()}function xt(){X(),K=setInterval(()=>{document.hidden||X()},_t),document.addEventListener(`visibilitychange`,bt)}function St(){K&&clearInterval(K),K=void 0,document.removeEventListener(`visibilitychange`,bt)}function Z(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Ct=800,wt={boost:`override.comfort`,eco:`override.eco`,custom:`override.custom`},Tt={boost:`comfort`,eco:`eco`,custom:`custom`},Et=[{value:`auto`,icon:`mdi:autorenew`,key:`mode.auto`},{value:`heat_only`,icon:`mdi:fire`,key:`mode.heat_only`},{value:`cool_only`,icon:`mdi:snowflake`,key:`mode.cool_only`},{value:`fan_only`,icon:`mdi:fan`,key:`mode.fan_only`},{value:`dry`,icon:`mdi:water-percent`,key:`mode.dry`},{value:`device_auto`,icon:`mdi:auto-mode`,key:`mode.device_auto`},{value:`off`,icon:`mdi:power`,key:`mode.off`}],Q=class extends M{constructor(...e){super(...e),this._feed=null,this._feedError=``,this._now=R()/1e3,this._pending=null,this._customHeat=21,this._customCool=24,this._optimisticOverride=null,this._modeDraft=null,this._controlDraft=null,this._tempsDraft=null,this._error=``,this._tempsEdit=0}static getConfigForm(){return{schema:[{name:`area`,required:!0,selector:{area:{}}},{name:`compact`,selector:{boolean:{}}},{name:`hide_override`,selector:{boolean:{}}},{name:`hide_mode`,selector:{boolean:{}}},{name:`hide_climate_control`,selector:{boolean:{}}},{name:`hide_temperatures`,selector:{boolean:{}}}],computeLabel:e=>I(`roomcard.editor.${e.name}`,F())}}static getStubConfig(e){return{type:`custom:thermalaccountant-room-card`,area:Object.values(e?.entities??{}).find(e=>e.platform===`thermalaccountant`&&e.entity_id.startsWith(`climate.`)&&e.area_id)?.area_id??Object.keys(e?.areas??{})[0]??``}}setConfig(e){if(!e)throw Error(`Invalid configuration`);e.area!==this._config?.area&&(this._flushTemps(),this._resetDrafts()),this._config=e}getCardSize(){let e=this._config;return e?.compact?2+(this._shown(e.hide_override)||this._shown(e.hide_mode)||this._shown(e.hide_climate_control)?1:0)+(this._shown(e.hide_temperatures)?2:0):3+(this._shown(e?.hide_override)?2:0)+(this._shown(e?.hide_mode)?2:+!!this._shown(e?.hide_climate_control))+(this._shown(e?.hide_temperatures)?3:0)}getGridOptions(){return this._config?.compact?{columns:6,min_columns:6}:{columns:12,min_columns:9}}connectedCallback(){super.connectedCallback(),this.hass&&vt(this.hass),this._unsubscribe=yt((e,t)=>{this._feed=e,this._feedError=t}),this._clock=setInterval(()=>this._now=R()/1e3,3e4)}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe?.(),this._unsubscribe=void 0,this._clock&&clearInterval(this._clock),this._clock=void 0,this._flushTemps()}willUpdate(e){e.has(`hass`)&&this.hass&&vt(this.hass)}_compactTitle(e){return this._config?.compact?e:D}_shown(e){return e!==!0}get _lang(){return this.hass?.language??`en`}get _room(){let e=this._config?.area;return e?this._feed?.rooms[e]:void 0}_climateMode(e){return this._modeDraft??e.climate_mode??`auto`}_temps(e){return this._tempsDraft??{comfortHeat:e.comfort_heat??e.comfort_temp??21,comfortCool:e.comfort_cool??24,ecoHeat:e.eco_heat??e.eco_temp??17,ecoCool:e.eco_cool??27}}_override(e){if(this._optimisticOverride)return this._optimisticOverride;let t=e.live;return t?.override_active&&t.override_type?{type:t.override_type,until:t.override_until}:{type:null,until:null}}_resetDrafts(){this._pending=null,this._optimisticOverride=null,this._modeDraft=null,this._controlDraft=null,this._tempsDraft=null,this._error=``}render(){if(!this._config||!this.hass)return D;if(!this._config.area)return this._renderMessage(I(`roomcard.no_area`,this._lang));if(!this._feed)return this._renderMessage(this._feedError||I(`roomcard.loading`,this._lang),this._feedError?`error`:``);let e=this._room,t=e?Xe(e,0):`empty`;if(e&&(t===`outdoor`||t===`sensor`))return this._renderMonitorOnly(e);if(!e||(e.devices?.length??0)===0)return this._renderMessage(I(`roomcard.unknown_room`,this._lang),``,!0);let n=e.live,r=n?.mode,i=(this._controlDraft??e.climate_control_enabled!==!1)&&this._feed.climate_control_active;return T`
      <ha-card class=${this._config.compact?`compact`:``}>
        <div class="accent ${r?qe(r):`mode-other`}"></div>
        <div class="content">
          ${this._renderHeader(e)}
          ${n?this._renderStatus(e,i):T` <div class="hint">${I(`card.waiting`,this._lang)}</div> `}
          <div class="controls">
            ${this._shown(this._config.hide_override)?this._renderOverride(e):D}
            ${this._renderMode(e)}
          </div>
          ${this._shown(this._config.hide_temperatures)?this._renderTemps(e):D}
          <div class="error" role="status" aria-live="polite">${this._error}</div>
        </div>
      </ha-card>
    `}_renderMonitorOnly(e){let t=e.live,n=this._lang;return T`
      <ha-card class=${this._config?.compact?`compact`:``}>
        <div class="content">
          <div class="header">
            ${this._renderName(e.area_id,e)}
            <span class="mode-pill mode-other"
              >${I(e.is_outdoor?`card.outdoor`:`card.measure_only`,n)}</span
            >
          </div>
          <div class="temps">
            <span class="current">
              ${t?.current_temp==null?`--`:U(st(t)??t.current_temp,this.hass)}<span
                class="unit"
                >${ot(this.hass)}</span
              >
            </span>
            ${t?.current_humidity==null?D:T`<div class="target-block">
                    ${I(`card.humidity`,n,{value:z(t.current_humidity)})}
                  </div>`}
          </div>
        </div>
      </ha-card>
    `}_renderMessage(e,t=``,n=!1){return T`
      <ha-card class=${this._config?.compact?`compact`:``}>
        <div class="content">
          ${this._config?.area?T`<div class="header">${this._renderName(this._config.area,void 0)}</div>`:D}
          <div class="hint ${t}">${e}</div>
          ${n?T`<a class="open-link" href=${this._roomPath()} @click=${this._openRoom}
                  >${I(`roomcard.open_room`,this._lang)}</a
                >`:D}
        </div>
      </ha-card>
    `}_roomPath(){return`/thermalaccountant/room/${encodeURIComponent(this._config?.area??``)}`}_renderName(e,t){let n=t?.display_name||this.hass.areas?.[e]?.name||e;return T`<a class="name" href=${this._roomPath()} @click=${this._openRoom}>${n}</a>`}_renderHeader(e){let t=e.live?Qe({...e,climate_control_enabled:this._controlDraft??e.climate_control_enabled},this._feed?.climate_control_active??!0):null,n=t?.tone===`heat`?`mode-heating`:t?.tone===`cool`?`mode-cooling`:`mode-idle`;return T`
      <div class="header">
        ${this._renderName(e.area_id,e)}
        ${t?T`<span class="mode-pill ${n}">
                <span class="mode-dot"></span>
                ${I(t.key,this._lang)}${t.power==null?``:` · ${z(t.power)}`}
              </span>`:D}
      </div>
    `}_renderStatus(e,t){let n=e.live,r=this._lang,i=this._override(e),a=this._climateMode(e)===`auto`&&n.heat_target!=null&&n.cool_target!=null&&n.heat_target!==n.cool_target,o=n.target_temp??n.heat_target??n.cool_target,s=ot(this.hass),c=e=>U(e,this.hass,0,1),l=!this._optimisticOverride&&!!n.override_suppressed,u=et(n,r),d=``;return l?d=I(`roomcard.paused`,r):i.type&&(d=i.until?I(`hero.remaining`,r,{time:Ke(i.until,r,this._now)||V(0,r)}):I(`hero.permanent`,r)),T`
      <div class="temps">
        <span class="current">
          ${n.current_temp==null?`--`:U(st(n)??n.current_temp,this.hass)}<span
            class="unit"
            >${s}</span
          >
        </span>
        <div class="target-block">
          ${o!=null||a?T`<span class="target">
                  ${I(`card.target`,r)}
                  <strong
                    >${a?`${c(n.heat_target)}–${c(n.cool_target)}`:c(o)}
                    ${s}</strong
                  >
                </span>`:D}
          <span class="icons">
            ${n.window_open?T`<ha-icon
                    icon="mdi:window-open-variant"
                    role="img"
                    title=${I(`card.window_open`,r)}
                    aria-label=${I(`card.window_open`,r)}
                  ></ha-icon>`:D}
            ${n.presence_away?T`<ha-icon
                    icon="mdi:home-off-outline"
                    role="img"
                    title=${I(`card.presence_away`,r)}
                    aria-label=${I(`card.presence_away`,r)}
                  ></ha-icon>`:D}
            ${u?T`<ha-icon
                    icon=${u.icon}
                    role="img"
                    title=${tt(u,r)}
                    aria-label=${tt(u,r)}
                  ></ha-icon>`:D}
            ${n.current_humidity==null?D:T`<span class="humidity"
                    >${I(`card.humidity`,r,{value:z(n.current_humidity)})}</span
                  >`}
          </span>
        </div>
      </div>
      ${i.type?T`<div class="override-status ${l?`paused`:i.type}">
              <ha-icon
                icon=${l?`mdi:pause-circle-outline`:`mdi:timer-outline`}
                aria-hidden="true"
              ></ha-icon>
              <span>${I(wt[i.type],r)} · ${d}</span>
            </div>`:D}
      ${t?D:T`<div class="hint">
              ${I(this._feed?.climate_control_active===!1?`card.control_off_global`:`card.control_off_room`,r)}
            </div>`}
    `}_renderOverride(e){let t=this._lang,n=this._override(e).type,r=this._climateMode(e),i=this._pending?`custom`:n?Tt[n]:`schedule`,a=[...pt(e,t),{value:`custom`,label:I(`override.custom`,t),icon:`mdi:thermometer`}];return T`
      <section class="override-section ${this._pending?`expanded`:``}">
        <h4 id="ov-label">${I(`detail.override.label`,t)}</h4>
        <div class="segments" role="group" aria-labelledby="ov-label">
          ${a.map(t=>T`
              <button
                class="segment ${t.value} ${i===t.value?`active`:``}"
                aria-pressed=${i===t.value}
                title=${this._compactTitle(t.label)}
                @click=${()=>this._onQuickChoice(e,t.value)}
              >
                <ha-icon icon=${t.icon} aria-hidden="true"></ha-icon>
                <span>${t.label}</span>
              </button>
            `)}
        </div>
        ${this._pending?T`
                <div class="custom-row">
                  ${r===`cool_only`?D:this._customField(r===`auto`?`override.heat_to`:`override.target`,this._customHeat,e=>{this._customHeat=e,r===`auto`&&this._customCool<e&&(this._customCool=e)})}
                  ${r===`heat_only`?D:this._customField(r===`auto`?`override.cool_above`:`override.target`,this._customCool,e=>{this._customCool=e,r===`auto`&&this._customHeat>e&&(this._customHeat=e)})}
                </div>
                <div class="duration">
                  <span>${I(`detail.override.duration`,t)}</span>
                  ${this._holdChips(e).map(t=>T`<button class="chip" @click=${()=>this._activate(e,t)}>
                        ${t.label}
                      </button>`)}
                </div>
              `:D}
      </section>
    `}_renderMode(e){let t=this._shown(this._config?.hide_mode),n=this._shown(this._config?.hide_climate_control);if(!t&&!n)return D;let r=this._lang,i=this._climateMode(e),a=this._controlDraft??e.climate_control_enabled!==!1,o=T`<div class="section-head">
      ${t?T`<h4>${I(`roomcard.mode`,r)}</h4>`:T`<span></span>`}
      ${n?T`<button
              class="switch"
              role="switch"
              aria-checked=${a?`true`:`false`}
              aria-label=${I(`room.climate_control_toggle`,r)}
              title=${this._compactTitle(I(`room.climate_control_toggle`,r))}
              @click=${()=>this._saveRoom({climate_control_enabled:!a},`control`)}
            >
              <ha-icon class="switch-icon" icon="mdi:power" aria-hidden="true"></ha-icon>
              <span class="switch-label">${I(`room.climate_control_toggle`,r)}</span>
              <span class="track"><span class="thumb"></span></span>
            </button>`:D}
    </div>`,s=e.devices??[],c=Re(s,this.hass),l=Et.filter(e=>e.value===i||ze(e.value,s,c)),u=t?T`<div class="segments">
          ${l.map(e=>T`
              <button
                class="segment ${i===e.value?`active`:``}"
                aria-pressed=${i===e.value}
                aria-label=${I(e.key,r)}
                title=${this._compactTitle(I(e.key,r))}
                @click=${()=>i!==e.value&&this._saveRoom({climate_mode:e.value},`mode`)}
              >
                <ha-icon icon=${e.icon}></ha-icon>
                <span>${I(e.key,r)}</span>
              </button>
            `)}
        </div>`:D;return T`
      <section class="mode-section">
        ${this._config?.compact?T`${u}${o}`:T`${o}${u}`}
      </section>
    `}_renderTemps(e){let t=this._lang,n=this._climateMode(e),r=this._temps(e),i=n===`auto`,a=I(`mode.heating`,t),o=I(`mode.cooling`,t),s=(s,c,l)=>{let u=I(s,t);return T`
        <span class="row-label">${u}</span>
        ${n===`cool_only`?D:this._stepper(i?`${u} ${a}`:u,r[c],t=>this._editTemps(e,c,t),i?`mdi:fire`:void 0)}
        ${n===`heat_only`?D:this._stepper(i?`${u} ${o}`:u,r[l],t=>this._editTemps(e,l,t),i?`mdi:snowflake`:void 0)}
      `};return T`
      <section class="temps-section">
        <h4>${I(`roomcard.temperatures`,t)}</h4>
        <div class="temp-grid ${i?`auto`:`single`}">
          ${i?T`
                  <span class="corner"></span>
                  <span class="col-head"><ha-icon icon="mdi:fire"></ha-icon>${a}</span>
                  <span class="col-head"><ha-icon icon="mdi:snowflake"></ha-icon>${o}</span>
                `:D}
          ${s(`override.comfort`,`comfortHeat`,`comfortCool`)}
          ${s(`override.eco`,`ecoHeat`,`ecoCool`)}
        </div>
      </section>
    `}_customField(e,t,n){let r=I(e,this._lang).replace(/:\s*$/,``);return T`
      <div class="custom-field">
        <span class="field-label">${r}</span>
        ${this._stepper(r,t,n)}
      </div>
    `}_stepper(e,t,n,r){let i=this._lang;return T`
      <div class="stepper" role="group" aria-label=${e}>
        <button
          class="step"
          aria-label=${I(`roomcard.lower`,i,{name:e})}
          aria-disabled=${t<=5?`true`:`false`}
          @click=${()=>t>5&&n(this._step(t,-1))}
        >
          <ha-icon icon="mdi:minus"></ha-icon>
        </button>
        <span class="value" aria-live="polite"
          >${r?T`<ha-icon class="side-icon" icon=${r} aria-hidden="true"></ha-icon>`:D}${U(t,this.hass,0,1)}
          ${ot(this.hass)}</span
        >
        <button
          class="step"
          aria-label=${I(`roomcard.raise`,i,{name:e})}
          aria-disabled=${t>=35?`true`:`false`}
          @click=${()=>t<35&&n(this._step(t,1))}
        >
          <ha-icon icon="mdi:plus"></ha-icon>
        </button>
      </div>
    `}_step(e,t){let n=H(this.hass)?1:.5,r=ct(e,this.hass)/n,i=lt((t>0?Math.floor(r+1e-6)+1:Math.ceil(r-1e-6)-1)*n,this.hass);return Math.min(35,Math.max(5,i))}_openRoom(e){e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||(e.preventDefault(),history.pushState(null,``,this._roomPath()),window.dispatchEvent(new CustomEvent(`location-changed`,{detail:{replace:!1}})))}_onQuickChoice(e,t){if(this._error=``,t===`custom`){if(this._pending){this._pending=null;return}this._pending=`custom`;let t=e.live,n=this._temps(e);this._customHeat=t?.override_type===`custom`&&t.override_heat!=null?t.override_heat:n.comfortHeat,this._customCool=t?.override_type===`custom`&&t.override_cool!=null?t.override_cool:n.comfortCool}else this._pending=null,this._quick(e,t)}async _quick(e,t){let n=R()/1e3,r=nt(e,this.hass.states);this._optimisticOverride=t===`schedule`?{type:null,until:null}:{type:t===`comfort`?`boost`:`eco`,until:gt(e.device_override_hold_minutes,r,n)};try{this._tempsTimer&&(clearTimeout(this._tempsTimer),await this._saveTemps()),await this.hass.callWS(mt(e,t)),await X(!0)}catch(e){this._error=this._message(e,t===`schedule`?`override.error_clear`:`override.error_set`)}this._optimisticOverride=null}_holdChips(e){let t=this._lang,n=[],r=R()/1e3,i=nt(e,this.hass.states);i!=null&&i>r&&n.push({label:I(`detail.override.until_change`,t,{time:$e(i)}),hours:`until`});let a=[.5,1,2,4],o=e.device_override_hold_minutes;o!=null&&o>0&&!a.includes(o/60)&&n.push({label:Ge(o/60,t),hours:o/60});for(let e of a)n.push({label:Ge(e,t),hours:e});return n.push({label:I(`hero.permanent`,t),hours:0}),n}async _activate(e,t){let n=this._pending;if(!n)return;let r=this._climateMode(e),i={heat:this._customHeat,cool:this._customCool},a=ut(n,r,this._temps(e),i);if(dt(a.heat,a.cool)){this._error=I(`override.invalid_band`,this._lang);return}let o=R()/1e3,s=nt(e,this.hass.states),c=t.hours,l=c===`until`,u=l?4:c;this._pending=null,this._error=``,this._optimisticOverride={type:n,until:l?s!=null&&s>o?s:o+14400:u===0?null:o+u*3600},this._refocusPreset(n);try{this._tempsTimer&&(clearTimeout(this._tempsTimer),await this._saveTemps()),await this.hass.callWS(ft(e.area_id,n,u,r,i,l)),await X(!0)}catch(e){this._error=this._message(e,`override.error_set`)}this._optimisticOverride=null}async _refocusPreset(e){let t=this.shadowRoot,n=!!t?.activeElement;await this.updateComplete,n&&!t?.activeElement&&t?.querySelector(`.override-section .segment.${Tt[e]}`)?.focus()}async _saveRoom(e,t){if(this._config?.area){this._error=``,t===`mode`?this._modeDraft=e.climate_mode:this._controlDraft=e.climate_control_enabled;try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:this._config.area,...e}),await X(!0)}catch(e){this._error=this._message(e,`roomcard.error_save`)}t===`mode`?this._modeDraft=null:this._controlDraft=null}}_editTemps(e,t,n){let r={...this._temps(e),[t]:n};t===`comfortHeat`&&r.comfortCool<n&&(r.comfortCool=n),t===`comfortCool`&&r.comfortHeat>n&&(r.comfortHeat=n),t===`ecoHeat`&&r.ecoCool<n&&(r.ecoCool=n),t===`ecoCool`&&r.ecoHeat>n&&(r.ecoHeat=n),this._tempsDraft=r,this._tempsEdit+=1,this._tempsTimer&&clearTimeout(this._tempsTimer),this._tempsTimer=setTimeout(()=>void this._saveTemps(),Ct)}_flushTemps(){this._tempsTimer&&(clearTimeout(this._tempsTimer),this._saveTemps())}async _saveTemps(){this._tempsTimer=void 0;let e=this._tempsDraft,t=this._config?.area;if(!e||!t)return;let n=this._tempsEdit;try{await this.hass.callWS({type:`thermalaccountant/rooms/save`,area_id:t,comfort_heat:e.comfortHeat,comfort_cool:e.comfortCool,eco_heat:e.ecoHeat,eco_cool:e.ecoCool}),await X(!0)}catch(e){this._error=this._message(e,`roomcard.error_save`)}n===this._tempsEdit&&(this._tempsDraft=null)}_message(e,t){return Le(e,I(t,this._lang),this._lang)}static{this.styles=[at,it,o`
      :host {
        display: block;
      }

      ha-card {
        position: relative;
        overflow: hidden;
        height: 100%;
        box-sizing: border-box;
        container-type: inline-size;
      }

      .accent {
        position: absolute;
        inset: 0 auto 0 0;
        width: 4px;
      }

      .accent.mode-heating {
        background: var(--rs-heat);
      }

      .accent.mode-cooling {
        background: var(--rs-cool);
      }

      .accent.mode-idle,
      .accent.mode-other {
        background: var(--disabled-text-color, #bdbdbd);
      }

      .content {
        padding: 16px 16px 12px 20px;
      }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
      }

      .name {
        font-size: 16px;
        font-weight: 500;
        color: var(--primary-text-color);
        text-decoration: none;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
        min-height: 44px;
        line-height: 44px;
      }

      .name:hover {
        text-decoration: underline;
      }

      .mode-pill {
        flex-shrink: 0;
        gap: 5px;
        font-size: 12px;
        padding: 3px 10px;
        border-radius: 12px;
      }

      .mode-dot {
        width: 7px;
        height: 7px;
      }

      .temps {
        display: flex;
        align-items: flex-end;
        gap: 12px;
        flex-wrap: wrap;
      }

      .current {
        font-size: 40px;
        font-weight: 300;
        line-height: 1;
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .unit {
        font-size: 18px;
        color: var(--secondary-text-color);
        margin-left: 2px;
      }

      .target-block {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 13px;
        color: var(--secondary-text-color);
        padding-bottom: 3px;
      }

      .target strong {
        font-weight: 500;
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .icons {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .icons ha-icon {
        --mdc-icon-size: 16px;
      }

      .override-status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 12px;
        padding: 4px 10px;
        border-radius: 12px;
        font-size: 13px;
        font-variant-numeric: tabular-nums;
      }

      .override-status ha-icon {
        --mdc-icon-size: 16px;
      }

      .override-status.paused {
        color: var(--secondary-text-color);
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
      }

      .override-status.boost {
        color: var(--rs-warn-text);
        background: color-mix(in srgb, var(--rs-warn) 12%, transparent);
      }

      .override-status.eco {
        color: var(--rs-ok-text);
        background: color-mix(in srgb, var(--rs-ok) 12%, transparent);
      }

      .override-status.custom {
        color: var(--rs-cool-text);
        background: color-mix(in srgb, var(--rs-cool) 12%, transparent);
      }

      .hint {
        margin-top: 10px;
        font-size: 13px;
        color: var(--secondary-text-color);
      }

      .hint.error,
      .error {
        color: var(--rs-err-text);
        font-size: 13px;
      }

      .error:not(:empty) {
        margin-top: 10px;
      }

      .open-link {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        color: var(--primary-color);
        font-size: 14px;
      }

      section {
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      }

      h4 {
        margin: 0 0 8px;
        font-size: 13px;
        font-weight: 500;
        color: var(--secondary-text-color);
      }

      .section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 4px;
      }

      .section-head h4 {
        margin: 0;
      }

      button {
        font: inherit;
        color: inherit;
        touch-action: manipulation;
      }

      button:focus-visible {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
      }

      /* one row, as many equal columns as options (quick choice has 3 or 4) */
      .segments {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        gap: 8px;
      }

      .segment {
        min-height: 56px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 6px 4px;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 10px;
        background: transparent;
        color: var(--primary-text-color);
        font-size: 12px;
        line-height: 1.2;
        text-align: center;
        cursor: pointer;
        min-width: 0;
        overflow-wrap: break-word;
        hyphens: auto;
        transition:
          background-color 0.15s,
          border-color 0.15s;
      }

      .segment ha-icon {
        --mdc-icon-size: 18px;
        flex-shrink: 0;
      }

      .segment:hover:not(:disabled) {
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04);
      }

      .segment:disabled {
        opacity: 0.4;
        cursor: default;
      }

      /* one selected look for every option, like the panel's segmented controls */
      .segment.active {
        border-color: var(--primary-color);
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
        color: var(--primary-color);
      }

      .custom-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
        gap: 8px 12px;
        margin-top: 10px;
      }

      .custom-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .field-label {
        font-size: 12px;
        color: var(--secondary-text-color);
      }

      .duration {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
        font-size: 13px;
        color: var(--secondary-text-color);
      }

      .chip {
        min-width: 56px;
        min-height: 44px;
        border-radius: 22px;
        border: 1px solid var(--primary-color);
        background: transparent;
        color: var(--primary-color);
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
      }

      .chip:hover {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
      }

      .switch {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        min-height: 44px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        font-size: 13px;
        color: var(--secondary-text-color);
      }

      .track {
        position: relative;
        width: 36px;
        height: 20px;
        border-radius: 10px;
        background: var(--disabled-text-color, #bdbdbd);
        transition: background-color 0.15s;
        flex-shrink: 0;
      }

      .thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--card-background-color, #fff);
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        transition: transform 0.15s;
      }

      .switch[aria-checked="true"] .track {
        background: var(--primary-color);
      }

      .switch[aria-checked="true"] .thumb {
        transform: translateX(16px);
      }

      .temp-grid {
        display: grid;
        align-items: center;
        gap: 8px 12px;
      }

      .temp-grid.single {
        grid-template-columns: 1fr auto;
      }

      .temp-grid.auto {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      }

      .temp-grid.auto .corner {
        display: none;
      }

      .temp-grid.auto .row-label {
        grid-column: 1 / -1;
        margin-bottom: -4px;
      }

      @container (max-width: 339px) {
        .temp-grid.auto {
          grid-template-columns: minmax(0, 1fr);
        }

        .temp-grid.auto .col-head {
          display: none;
        }

        .temp-grid.auto .side-icon {
          display: inline-block;
        }
      }

      @container (max-width: 259px) {
        .temp-grid.single {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .col-head {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: var(--secondary-text-color);
      }

      .col-head ha-icon {
        --mdc-icon-size: 14px;
      }

      @container (min-width: 440px) {
        .temp-grid.auto {
          grid-template-columns: auto 1fr 1fr;
        }

        .temp-grid.auto .corner {
          display: block;
        }

        .temp-grid.auto .row-label {
          grid-column: auto;
          margin-bottom: 0;
        }
      }

      .row-label {
        font-size: 14px;
        color: var(--primary-text-color);
      }

      .stepper {
        min-width: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 22px;
      }

      .step {
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--primary-text-color);
        cursor: pointer;
      }

      .step ha-icon {
        --mdc-icon-size: 18px;
      }

      .step:hover:not([aria-disabled="true"]) {
        background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
      }

      .step[aria-disabled="true"] {
        opacity: 0.35;
        cursor: default;
      }

      .side-icon {
        display: none;
        --mdc-icon-size: 14px;
        margin-right: 2px;
        color: var(--secondary-text-color);
      }

      .value {
        flex: 1;
        min-width: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        white-space: nowrap;
        text-align: center;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
      }

      .switch-icon {
        display: none;
        --mdc-icon-size: 18px;
      }

      /* Compact: one status block, icon-only controls side by side. */
      .compact .content {
        padding: 10px 12px 8px 16px;
      }

      .compact .name {
        font-size: 15px;
        line-height: 1.25;
        white-space: normal;
        overflow-wrap: break-word;
        flex-shrink: 0;
        max-width: 100%;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        padding: 13px 0;
        min-height: 0;
      }

      .compact .header {
        flex-wrap: wrap;
        row-gap: 4px;
      }

      .compact .current {
        font-size: 28px;
      }

      .compact .unit {
        font-size: 14px;
      }

      .compact .override-status {
        margin-top: 6px;
      }

      .compact h4,
      .compact .switch-label,
      .compact .segment span {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      .compact .switch-icon {
        display: inline-block;
      }

      .compact .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 16px;
      }

      .compact .controls section {
        flex: 0 1 auto;
        margin-top: 8px;
        padding-top: 0;
        border-top: none;
      }

      .compact .controls section.expanded {
        flex-basis: 100%;
      }

      .compact .mode-section {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px 12px;
      }

      .compact .mode-section .section-head {
        margin: 0;
      }

      /* wraps: four quick options do not fit a 6-column card in one row */
      .compact .segments {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .compact .segment {
        flex: 0 0 44px;
        min-height: 44px;
        padding: 0;
      }

      .compact .chip {
        min-width: 44px;
      }

      .compact .temps-section {
        margin-top: 8px;
        padding-top: 8px;
      }

      @media (prefers-reduced-motion: reduce) {
        .segment,
        .track,
        .thumb {
          transition: none;
        }
      }
    `]}};Z([Fe({attribute:!1})],Q.prototype,`hass`,void 0),Z([N()],Q.prototype,`_config`,void 0),Z([N()],Q.prototype,`_feed`,void 0),Z([N()],Q.prototype,`_feedError`,void 0),Z([N()],Q.prototype,`_now`,void 0),Z([N()],Q.prototype,`_pending`,void 0),Z([N()],Q.prototype,`_customHeat`,void 0),Z([N()],Q.prototype,`_customCool`,void 0),Z([N()],Q.prototype,`_optimisticOverride`,void 0),Z([N()],Q.prototype,`_modeDraft`,void 0),Z([N()],Q.prototype,`_controlDraft`,void 0),Z([N()],Q.prototype,`_tempsDraft`,void 0),Z([N()],Q.prototype,`_error`,void 0);var Dt=`thermalaccountant-room-card`;customElements.whenDefined(`home-assistant`).then(()=>{window.customElements.get(Dt)||window.customElements.define(Dt,Q);let e=`roommind-room-card`;window.customElements.get(e)||window.customElements.define(e,class extends Q{})});var $=window;$.customCards=$.customCards??[],$.customCards.some(e=>e.type===`thermalaccountant-room-card`)||$.customCards.push({type:`thermalaccountant-room-card`,get name(){return I(`roomcard.name`,F())},get description(){return I(`roomcard.description`,F())},preview:!0})})();