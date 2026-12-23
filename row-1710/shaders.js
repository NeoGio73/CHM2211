// Shaders: lamp light on surfaces, light scattered by fog, wet asphalt, and the camcorder tape.
// Fog glow is an exact line integral for each lamp (light scattered along the view ray), so when a lamp
// dims, its halo, its pool of light and its reflection all dim together.

export const ROW_COUNT = 17, LAMP_H = 8.2, Z0 = - 12, DZ = 9, X_IN = 7.5, X_OUT = 25, FRONT_Z = - 196;

export const LIGHTS = /* glsl */`
#define ROWS ${ ROW_COUNT }
uniform float uRow[ROWS];
uniform vec3 uFloodC;
#define FLOODC uFloodC
uniform float uLampI, uSigma, uTime, uFlood, uLobby, uTorch;
uniform int uSides;
uniform vec3 uFloodP, uAmb, uAmbTop, uCamP, uCamD;
#ifdef HALL
const vec3 SODIUM = vec3(1.0, 0.60, 0.235), EMBER = vec3(1.0, 0.26, 0.04); // light bulbs, not street lamps
#elif defined(LAB)
const vec3 SODIUM = vec3(0.70, 0.96, 0.80), EMBER = vec3(0.95, 0.42, 0.30); // fluorescent tubes. A dying one goes pink at the ends
#else
const vec3 SODIUM = vec3(1.0, 0.375, 0.055), EMBER = vec3(1.0, 0.17, 0.02);
#endif
const vec3 COLD = vec3(0.80, 0.94, 1.0), HALIDE = vec3(1.0, 0.97, 0.88);
#ifdef ROAD
#define LOBX 5.2
#define LOBY 2.7
float sideX(int s){ return s==0 ? -5.2 : 5.2; }
#elif defined(PIER)
#define LOBX 5.2
#define LOBY 2.7
float sideX(int s){ return s==0 ? -2.6 : 2.6; }
#elif defined(HALL)
#define LOBX 1.0
#define LOBY 2.3
float sideX(int s){ return 0.; }
#elif defined(LAB)
#define LOBX 1.0
#define LOBY 2.3
float sideX(int s){ return s==0 ? -2.6 : 2.6; }
#else
#define LOBX 8.5
#define LOBY 2.3
float sideX(int s){ return s==0 ? -${ X_IN.toFixed( 1 ) } : s==1 ? ${ X_IN.toFixed( 1 ) } : s==2 ? -${ X_OUT.toFixed( 1 ) } : ${ X_OUT.toFixed( 1 ) }; }
#endif
#ifdef PIER
#define LAMPY 5.0
uniform float uSun;
const vec3 SUND=vec3(.0447,.0547,-.9975), DAWN=vec3(1.0,.50,.20);
#elif defined(LAB)
#define INDOOR
#define LAMPY 3.0
uniform float uSun;
float port(vec3 P, vec3 L){ return 1.; }
float inHall(vec3 P){ return P.x<-4.75 && P.y>.96 && P.y<2.045 && abs(mod(P.z+21.,9.)-4.5)<1.25 ? .12 : 1.; } // the hoods are dark inside
#elif defined(HALL)
#define INDOOR
#define LAMPY 2.36
// one open doorway: ( which wall: 1 is x, 2 is z; where the wall is; middle of the opening; half its width ). Light from uFlood goes through it and nowhere else
uniform vec4 uPort; uniform float uOpen, uSun;
float port(vec3 P, vec3 L){ if(uPort.x<.5) return 1.; bool X=uPort.x<1.5; float a=X?P.x:P.z, b=X?L.x:L.z; if((a-uPort.y)*(b-uPort.y)>0.) return 1.; vec3 q=mix(P,L,(uPort.y-a)/(b-a)); return smoothstep(.05,-.03,abs((X?q.z:q.x)-uPort.z)-uPort.w)*smoothstep(.05,-.03,q.y-2.03); }
float inHall(vec3 P){ return abs(P.x)>1.80 ? 0. : P.z<-164.06 ? uOpen*smoothstep(-168.,-164.,P.z) : 1.; } // the hall lights stay in the hall
#else
#define LAMPY ${ LAMP_H.toFixed( 1 ) }
#endif
vec3 lampAt(int r,int s){ return vec3(sideX(s), LAMPY, ${ Z0.toFixed( 1 ) } - float(r)*${ DZ.toFixed( 1 ) }); }
float h11(float p){ p=fract(p*.1031); p*=p+33.33; return fract(p*(p+p)); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float n3(vec3 p){ float z=floor(p.z), f=fract(p.z); f=f*f*(3.-2.*f); return mix(n2(p.xy+z*37.17),n2(p.xy+(z+1.)*37.17),f); }
float fbm(vec2 p){ return n2(p)*.5+n2(p*2.03+7.1)*.27+n2(p*4.1+3.7)*.15+n2(p*8.3+1.9)*.08; }
float rowNear(float z){ float f=clamp((${ Z0.toFixed( 1 ) }-z)/${ DZ.toFixed( 1 ) },0.,float(ROWS)-1.001); int i=int(f); return mix(uRow[i],uRow[i+1],fract(f)); }
`;

// a layer of mist on the ground: thick at your ankles, gone by head height, rolling
export const MIST = /* glsl */`
uniform float uMist;
float mist(vec3 ro, vec3 rd, float t0, float t1){
	#ifdef PIER
	const float k=.36, sea=4.4;
	#else
	const float k=.92, sea=0.;
	#endif
	float T=min(t1,52.), d=max(T-t0,0.);
	float a=max(ro.y+sea+rd.y*t0,0.), b=max(ro.y+sea+rd.y*T,0.), lo=min(a,b), hi=max(a,b);
	float m=hi-lo<.02 ? exp(-k*lo)*d : (exp(-k*lo)-exp(-k*hi))/(k*(hi-lo))*d;
	vec3 p=ro+rd*min(T,11.), q=ro+rd*min(T,27.);
	float n=smoothstep(.28,.74,n3(vec3(p.x*.24+uTime*.13,p.y*.9-uTime*.08,p.z*.24+uTime*.06)))*.65+smoothstep(.30,.74,n3(vec3(q.x*.13-uTime*.07,q.y*.5,q.z*.13+uTime*.09)))*.6;
	return m*.105*(n+.10)*uMist;
}
`;

// light arriving at a surface point
export const SURFACE = /* glsl */`
vec3 surfaceLight(vec3 P, vec3 N, vec3 V, float gloss, out vec3 spec){
	float a=0., b=0., sa=0.;
	for(int r=0;r<ROWS;r++){
		float k=uRow[r]; if(k<.004) continue;
		float dz=${ Z0.toFixed( 1 ) }-float(r)*${ DZ.toFixed( 1 ) }-P.z;
		#ifdef INDOOR
		if(abs(dz)>21.) continue;
		#else
		if(abs(dz)>38.) continue;
		#endif
		for(int s=0;s<4;s++){
			if(s>=uSides) break;
			vec3 L=lampAt(r,s)-P; float d2=dot(L,L), d=sqrt(d2); L/=d;
			#ifdef INDOOR
			float down=.55+.45*smoothstep(-.3,.6,L.y);
			#else
			float down=smoothstep(-.1,.5,L.y);
			#endif
			float e=k*down*exp(-uSigma*d)/max(d2,.8);
			float nl=max((dot(N,L)+.12)/1.12,0.)*e;
			a+=nl; b+=nl*k;
			if(gloss>0.) sa+=e*pow(max(dot(N,normalize(L+V)),0.),90.)*gloss*14.;
		}
	}
	#ifdef INDOOR
	{ float o=inHall(P); a*=o; b*=o; sa*=o; }
	#endif
	vec3 c=(EMBER*(a-b)*.45+SODIUM*b)*uLampI;
	spec=SODIUM*min(sa*uLampI*.4,.5);
	vec3 L=uFloodP-P; float d2=dot(L,L), d=sqrt(d2); L/=d;
	#ifdef INDOOR
	float fl=uFlood*port(P,uFloodP); c+=FLOODC*fl*max(dot(N,L)*.9+.1,0.)*exp(-uSigma*.6*d)/max(d2,.15); if(gloss>0.) spec+=FLOODC*fl*pow(max(dot(N,normalize(L+V)),0.),90.)*gloss*4./max(d2,1.);
	#else
	c+=HALIDE*uFlood*max(dot(N,L),0.)*exp(-uSigma*.6*d)/d2;
	if(gloss>0.) spec+=HALIDE*uFlood*pow(max(dot(N,normalize(L+V)),0.),90.)*gloss*10./d2;
	for(int i=-1;i<=1;i++){
		L=vec3(float(i)*LOBX,LOBY,${ ( FRONT_Z + 0.6 ).toFixed( 1 ) })-P; d2=dot(L,L); d=sqrt(d2); L/=d;
		c+=COLD*uLobby*34.*max((dot(N,L)+.2)/1.2,0.)*exp(-uSigma*d)/max(d2,2.);
	}
	#endif
	L=uCamP+vec3(.12,.16,0.)-P; d2=dot(L,L); d=sqrt(d2); L/=d;
	float cone=smoothstep(.80,.97,dot(-L,uCamD));
	c+=HALIDE*uTorch*cone*max(dot(N,L),0.)/max(d2,1.);
	if(gloss>0.) spec+=HALIDE*uTorch*cone*pow(max(dot(N,normalize(L+V)),0.),60.)*gloss*3./max(d2,1.);
	c+=mix(uAmb,uAmbTop,N.y*.5+.5)*(.75+.25*N.y)*2.2;
	#ifdef PIER
	c+=DAWN*uSun*(max(dot(N,SUND),0.)*2.6+.10); if(gloss>0.) spec+=DAWN*uSun*pow(max(dot(N,normalize(SUND+V)),0.),40.)*gloss*1.6;
	#endif
	return c;
}
`;

export const FOG = /* glsl */`
float scat(vec3 ro, vec3 rd, float t0, float t1, vec3 L, float shade){
	vec3 q=L-ro; float b=dot(q,rd), h=sqrt(max(dot(q,q)-b*b,.10));
	float arc=atan((t1-b)/h)-atan((t0-b)/h);
	float tc=clamp(b,t0,t1); vec3 c=ro+rd*tc-L;
	float dn=mix(1., smoothstep(.62,-.55,c.y/(length(c)+.01))*.94+.06, shade);
	#ifdef INDOOR
	dn=1.;
	#endif
	return arc/h*exp(-uSigma*(1.55*(tc-t0)+1.5*h))*dn;
}
vec3 fogLight(vec3 ro, vec3 rd, float t0, float t1){
	float a=0., b=0.;
	for(int r=0;r<ROWS;r++){
		float k=uRow[r]; if(k<.004) continue;
		for(int s=0;s<4;s++){ if(s>=uSides) break; float v=k*scat(ro,rd,t0,t1,lampAt(r,s),1.); a+=v; b+=v*k; }
	}
	float g=.00068;
	vec3 c=(EMBER*(a-b)*.40+SODIUM*b)*uLampI*g*.86;
	#ifdef INDOOR
	// light coming out of a doorway, one step at a time along the view, so that the beam has the shape of the door
	if(uFlood>0.){ float T=min(t1,24.), s=0., o=h21(gl_FragCoord.xy+fract(uTime)*37.); for(int i=0;i<14;i++){ float t=mix(t0,T,(float(i)+o)/14.); vec3 p=ro+rd*t, L=uFloodP-p; s+=port(p,uFloodP)*exp(-uSigma*(t-t0+length(L)))/max(dot(L,L),.35); } c+=FLOODC*min(uFlood,9.)*g*1.15*s*max(T-t0,0.)/14.; }
	#else
	if(uFlood>0.) c+=HALIDE*uFlood*g*2.4*scat(ro,rd,t0,t1,uFloodP,0.)*(.07+.93*pow(max(dot(rd,normalize(uFloodP-ro)),0.),3.));
	for(int i=-1;i<=1;i++) c+=COLD*uLobby*34.*g*scat(ro,rd,t0,t1,vec3(float(i)*LOBX,LOBY+.3,${ ( FRONT_Z + 0.9 ).toFixed( 1 ) }),0.);
	#endif
	// slow drifting banks
	vec3 w=vec3(uTime*.35,uTime*.05,uTime*.12);
	float n=n3((ro+rd*min(t1,7.))*.21+w)*.34+n3((ro+rd*min(t1,20.))*.12+w*.8)*.36+n3((ro+rd*min(t1,44.))*.07+w*.6)*.30;
	n=smoothstep(.22,.78,n); c*=.52+.86*n;
	float d=t1-t0;
	vec3 amb=mix(uAmb,uAmbTop,smoothstep(-.02,.55,rd.y));
	c+=amb*(1.-exp(-uSigma*d*1.25))*(.8+.4*n);
	#ifdef PIER
	if(uSun>0.){ float sd=max(dot(rd,SUND),0.), sky=1.-exp(-uSigma*d*1.1); c+=uSun*sky*(DAWN*(.20*pow(sd,5.)+.75*pow(sd,40.)+2.4*pow(sd,420.))+vec3(.34,.20,.26)*.42*smoothstep(.42,-.02,abs(rd.y))*(.35+.65*sd)); if(d>250.) c+=uSun*vec3(1.,.62,.30)*14.*smoothstep(.99955,.99972,sd); }
	#endif
	// the camcorder's own light on the nearest fog
	c+=HALIDE*uTorch*.0016*smoothstep(.80,1.,dot(rd,uCamD))*(1.-exp(-min(d,12.)*.22))*(.5+n);
	// mist takes its color from whatever is lit around it
	float ms=1.-exp(-mist(ro,rd,t0,t1)); vec3 mp=ro+rd*min(t1,13.);
	c+=ms*(SODIUM*rowNear(mp.z)*uLampI*.00095+COLD*uLobby*.15*smoothstep(-160.,-190.,mp.z)+HALIDE*uFlood*.0000030+(uAmb+uAmbTop)*2.6+HALIDE*uTorch*.0022*smoothstep(.72,1.,dot(rd,uCamD)));
	return c;
}
`;

export const FULL_VERT = /* glsl */`varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const RAY = /* glsl */`
uniform sampler2D tDepth; uniform mat4 uInvVP; uniform vec3 uRo; uniform vec4 uPlane; varying vec2 vUv;
void ray(out vec3 rd, out float t0, out float t1){
	float z=texture2D(tDepth,vUv).r;
	vec4 w=uInvVP*vec4(vUv*2.-1.,z*2.-1.,1.); w.xyz/=w.w;
	vec3 v=w.xyz-uRo; t1=length(v); rd=v/t1; if(z>=.99999) t1=260.;
	t1=min(t1,260.);
	#ifdef HALL
	t0=dot(uPlane.xyz,uPlane.xyz)>.5 ? clamp((uPlane.w-dot(uPlane.xyz,uRo))/dot(uPlane.xyz,rd),0.,t1) : 0.; // it starts at the mirror, not behind it
	#else
	t0=uRo.y<0. && rd.y>0. ? min(-uRo.y/rd.y,t1) : 0.;
	#endif
}`;

// fog light alone, at reduced size; distance goes in alpha so the upsample can respect edges
export const FOG_FRAG = LIGHTS + MIST + FOG + RAY + /* glsl */`
void main(){ vec3 rd; float t0,t1; ray(rd,t0,t1); gl_FragColor=vec4(fogLight(uRo,rd,t0,t1),t1); }`;

// the picture seen in the wet ground: colour and fog in one pass
export const MIRROR_FRAG = LIGHTS + MIST + FOG + RAY + /* glsl */`
uniform sampler2D tColor;
void main(){ vec3 rd; float t0,t1; ray(rd,t0,t1); vec3 c=texture2D(tColor,vUv).rgb;
	gl_FragColor=vec4(min(c*exp(-uSigma*(t1-t0))+fogLight(uRo,rd,t0,t1),vec3(40.)),1.); }`;

export const COMPOSITE_FRAG = LIGHTS + MIST + /* glsl */`
uniform sampler2D tColor,tFog,tDepth; uniform mat4 uInvVP; uniform vec3 uRo; uniform vec2 uFogPx; varying vec2 vUv;
void main(){
	float z=texture2D(tDepth,vUv).r; vec4 w=uInvVP*vec4(vUv*2.-1.,z*2.-1.,1.); w.xyz/=w.w;
	float t=z>=.99999?260.:min(length(w.xyz-uRo),260.);
	vec2 p=vUv/uFogPx-.5, f=fract(p); p=(floor(p)+.5)*uFogPx;
	vec3 s=vec3(0.); float sw=0.;
	for(int j=0;j<2;j++) for(int i=0;i<2;i++){
		vec4 q=texture2D(tFog,p+vec2(float(i),float(j))*uFogPx);
		float k=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)+.002; k/=.02+abs(q.a-t)/(t+1.);
		s+=q.rgb*k; sw+=k;
	}
	gl_FragColor=vec4(min(texture2D(tColor,vUv).rgb*exp(-uSigma*t-mist(uRo,normalize(w.xyz-uRo),0.,t))+s/sw,vec3(60.)),1.);
}`;

export const DOWN_FRAG = /* glsl */`
uniform sampler2D t; uniform vec2 uPx; uniform float uFirst; varying vec2 vUv;
vec3 s(vec2 o){ vec3 c=texture2D(t,vUv+o*uPx).rgb; if(uFirst>0.) c=min(c,vec3(18.))/(1.+max(c.r,max(c.g,c.b))*.05); return c; }
void main(){ gl_FragColor=vec4((s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.25,1.); }`;
export const UP_FRAG = /* glsl */`
uniform sampler2D t, tBase; uniform vec2 uPx; uniform float uK; varying vec2 vUv;
void main(){ vec3 c=vec3(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) c+=texture2D(t,vUv+vec2(float(i),float(j))*uPx).rgb*(i==0?2.:1.)*(j==0?2.:1.);
	gl_FragColor=vec4(texture2D(tBase,vUv).rgb+c/16.*uK,1.); }`;
// CCD smear: very bright lights leave a vertical streak on an old camcorder's sensor
export const SMEAR_FRAG = /* glsl */`
uniform sampler2D t; varying vec2 vUv;
void main(){ vec3 c=vec3(0.); for(int i=0;i<40;i++) c+=max(texture2D(t,vec2(vUv.x,(float(i)+.5)/40.)).rgb-vec3(2.2),0.); gl_FragColor=vec4(c/40.,1.); }`;

export const GRADE_FRAG = /* glsl */`
uniform sampler2D tHdr,tBloom,tSmear; uniform float uExp,uBloom,uBlur,uAsp; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
	vec3 c=texture2D(tHdr,vUv).rgb;
	if(uBlur>.0004){ float w=1.; for(int i=0;i<18;i++){ float r=sqrt((float(i)+.5)/18.), a=float(i)*2.39996; c+=min(texture2D(tHdr,vUv+vec2(cos(a)/uAsp,sin(a))*r*uBlur).rgb,vec3(12.)); w+=1.; } c/=w; }
	c+=texture2D(tBloom,vUv).rgb*uBloom+texture2D(tSmear,vUv).rgb*.16;
	c=aces(c*uExp); c=mix(c,c*c*(3.-2.*c),.62);
	float l=dot(c,vec3(.299,.587,.114));
	c=mix(vec3(l),c,mix(.80,1.,smoothstep(.08,.5,l)));
	c=c*vec3(1.,.985,.97)+vec3(.020,.017,.024)*(1.-l);
	gl_FragColor=vec4(pow(c,vec3(1./2.05)),1.);
}`;

export const TAPE_FRAG = /* glsl */`
uniform sampler2D tPic,tOsd; uniform vec2 uPic; uniform float uFlip,uFlipOsd,uTime,uNoise,uRew,uBlue,uFade,uLens,uGain,uBand; varying vec2 vUv;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 pic(vec2 u){
	vec2 q=clamp(u,.001,.999); if(uFlip>.5) q.x=1.-q.x; vec3 c=mix(texture2D(tPic,q).rgb,vec3(.055,.035,.86),uBlue);
	vec4 o=texture2D(tOsd,vec2(uFlipOsd>.5?1.-u.x:u.x,u.y)); return mix(c,o.rgb,o.a);
}
float Y(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
void main(){
	vec2 p=vUv*2.-1.; float r2=dot(p*vec2(.8,.6),p*vec2(.8,.6)); vec2 u=p*(1.+uLens*r2)/(1.+uLens*.75)*.5+.5;
	float fr=floor(uTime*30.), ln=floor(u.y*240.), n=uNoise;
	u.x+=(h(vec2(ln,fr))-.5)*.0009*n;
	// head switching at the foot of the frame, a drifting tracking band, and rewind bars
	float foot=smoothstep(.040,.0,u.y); u.x+=foot*(.018+.05*h(vec2(ln*.3,fr)))*n;
	float band=smoothstep(.05,.0,abs(u.y-uBand))*n; u.x+=band*(h(vec2(ln,fr+3.))-.5)*.03;
	float bars=smoothstep(.55,.9,sin(u.y*19.+uTime*21.)*.5+.5)*uRew; u.x+=(uRew*.05*sin(u.y*7.+uTime*9.)+bars*(h(vec2(ln,fr))-.5)*.16);
	float px=1./uPic.x;
	// brightness is sharp, colour is smeared and late: that is how VHS stores a picture
	vec3 c0=pic(u); float y0=Y(c0), yl=Y(pic(u-vec2(px*2.2,0.))), yr=Y(pic(u+vec2(px*2.2,0.)));
	float y=y0*.55+(yl+yr)*.225; y+=(y0-yl)*.35;
	vec3 ch=vec3(0.); for(int i=0;i<6;i++){ vec3 c=pic(u+vec2(px*(-13.+float(i)*4.),1.2/uPic.y)); ch+=c-Y(c); } ch/=6.;
	vec3 col=vec3(y)+ch*1.08;
	float g=h(floor(vec2(vUv.x*uPic.x*.55,vUv.y*uPic.y*.9))+fr*17.)-.5, g2=h(floor(vec2(vUv.x*uPic.x*.12,vUv.y*uPic.y*.5))+fr*7.)-.5;
	col+=(g*.058+g2*vec3(.03,-.012,.045))*n*uGain*(1.-y*.55);
	col*=1.-.055*(.5+.5*cos(vUv.y*uPic.y*3.14159))*step(.2,n);
	float sp=max(foot,max(band*.6,bars)); col=mix(col,vec3(h(vec2(floor(u.x*170.),ln+fr*3.))),sp*step(.72,h(vec2(floor(u.x*60.)+fr,ln)))*.75);
	col+=vec3(.05,.07,.11)*smoothstep(.022,.0,vUv.x)*n;
	col*=1.-.42*r2*r2-.14*r2;
	gl_FragColor=vec4(col*uFade,1.);
}`;

// ---------- surfaces ----------

export const LIT_VERT = /* glsl */`
attribute float aRow; attribute vec3 aCol; varying vec3 vP,vN,vC; varying vec2 vUv; varying float vRow;
void main(){
	mat4 m=modelMatrix;
	#ifdef USE_INSTANCING
	m=m*instanceMatrix;
	#endif
	vec4 w=m*vec4(position,1.); vP=w.xyz; mat3 q=mat3(m); vN=q*(normal/max(vec3(dot(q[0],q[0]),dot(q[1],q[1]),dot(q[2],q[2])),vec3(1e-9))); vN/=max(length(vN),1e-9); // right for stretched parts too
	 vUv=uv; vRow=aRow; vC=aCol;
	gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const LIT_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP,vN,vC; varying vec2 vUv; uniform vec3 uColor,uEmit; uniform float uGloss,uGrain;
#ifdef MAP
uniform sampler2D uMap;
#endif
void main(){
	vec3 V=normalize(cameraPosition-vP), N=(dot(vN,vN)>1e-6?normalize(vN):V)*(gl_FrontFacing?1.:-1.), sp; vec3 a=uColor;
	if(uGloss>.7) N=normalize(N+(vec3(n2(vP.xy*46.+vP.z*31.),n2(vP.zy*46.),n2(vP.xz*46.))-.5)*.16);
	#ifdef COLS
	a*=vC;
	#endif
	#ifdef MAP
	a*=texture2D(uMap,vUv).rgb;
	#endif
	a*=1.-uGrain*(fbm((abs(N.y)>.5?vP.xz:vec2(vP.x+vP.z,vP.y))*vec2(3.,1.1))*.9);
	vec3 L=surfaceLight(vP,N,V,uGloss,sp);
	#ifdef RETRO
	L=max(L,SODIUM*uRow[int(clamp((-12.-vP.z)/9.+.5,0.,16.))]*2.6)+HALIDE*uTorch*max(dot(-V,-uCamD),0.)*smoothstep(26.,6.,length(cameraPosition-vP))*.35;
	#endif
	if(uGloss>0.){ vec3 q=reflect(-V,N); float fr=.05+.95*pow(clamp(1.-dot(N,V),0.,1.),4.), rl=rowNear(vP.z);
		sp+=uGloss*fr*(SODIUM*rl*uLampI*.0011*smoothstep(-.35,.45,q.y)*(1.-.5*smoothstep(.5,1.,q.y))+(uAmb+uAmbTop)*2.2+COLD*uLobby*.35*smoothstep(-150.,-190.,vP.z)*max(-q.z,0.)); }
	gl_FragColor=vec4(a*.318*L+sp+uEmit,1.);
}`;
// glowing things. aRow >= 0: a lamp head on that row. aRow = -1: lobby light. aRow = -2: constant.
export const GLOW_FRAG = LIGHTS + /* glsl */`
varying float vRow; varying vec3 vN,vP; varying vec2 vUv; uniform vec3 uColor; uniform float uK;
#ifdef MAP
uniform sampler2D uMap;
#endif
void main(){ vec3 c=uColor; float k=uK;
	if(vRow>-.5){ float r=uRow[int(vRow+.5)]; c=mix(EMBER,vec3(1.,.72,.36),r); k*=.0025+r*(vN.y<-.5?1.:.35); }
	else if(vRow>-1.5) k*=.015+uLobby;
	#ifdef MAP
	c*=texture2D(uMap,vUv).rgb;
	#endif
	gl_FragColor=vec4(c*k,1.); }`;

export const GROUND_VERT = /* glsl */`varying vec3 vP; varying vec4 vM; uniform mat4 uMirM; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vM=uMirM*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const GROUND_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP; varying vec4 vM; uniform sampler2D tMir,tNum; uniform float uWet;
void main(){
	vec2 p=vP.xz; float dist=length(cameraPosition-vP), fade=1./(1.+dist*.06);
	float big=fbm(p*.11+3.), mid=fbm(p*.9), fine=n2(p*31.), gr=n2(p*83.);
	float wet=smoothstep(.44,.60,big*.72+mid*.30)*uWet;
	float al=.050+.030*mid+.040*(fine-.5)*fade;
	// paint: lane edges, stalls, and the row numbers
	float ax=abs(p.x), worn=smoothstep(.26,.52,mid*.6+fine*.4), paint=0., dirt=0.; vec3 tint=vec3(1.,.98,.95);
	#ifdef ROAD
	// two lanes, sand and pine needles past the edge, and paved again at the weigh station
	float apron=smoothstep(-152.,-160.,p.y)*(1.-smoothstep(15.,17.,ax+mid*2.));
	dirt=smoothstep(4.35,4.85,ax+(mid-.5)*1.1)*(1.-apron);
	paint=max(step(abs(ax-3.85),.06),step(abs(ax-.13),.05)*step(-200.,p.y));
	if(p.y<-174.5&&p.y>-190.) paint=0.;
	if(ax<.3) tint=mix(tint,vec3(1.,.70,.16),paint);
	al=mix(al,.026+.050*mid+.055*(gr-.4)*fade+.03*fine,dirt); tint=mix(tint,vec3(.95,.76,.52),dirt); wet*=1.-dirt*.9;
	#elif defined(PIER)
	// gray boards, laid across, with gaps you can see the dark through
	if(ax>(p.y<-158.?12.:3.72)||p.y<-204.||p.y>34.) discard;
	float bz=p.y/.145, bi=floor(bz), bf=fract(bz), fw=smoothstep(1.0,.30,fwidth(bz)), gap=smoothstep(.075,.03,min(bf,1.-bf))*fw, butt=fw*smoothstep(.02,.006,abs(mod(p.x+h11(bi*3.1)*3.6,3.6)-1.8));
	float grain=n2(vec2(p.x*2.6,bi*13.7))*.55+n2(vec2(p.x*24.,bi*5.1+bf*3.))*.45;
	al=.085+.085*mix(.5,h11(bi*7.3),fw)+.10*(grain-.5)*(.4+.6*fw)+.02*(fine-.5)*fade; tint=vec3(1.,.95,.87);
	al*=1.-.7*smoothstep(.016,.008,length(vec2(mod(ax,1.2)-.6,(abs(bf-.5)-.25)*.145)));
	wet=smoothstep(.60,.70,big*.72+mid*.30)*.75*(1.-gap); gap=max(gap,butt*.7);
	#elif defined(LAB)
	// waxed vinyl tile, two colors, a foot square
	if(ax>5.6||p.y<-172.||p.y>14.) discard;
	vec2 tq=p/.3048, ti=floor(tq), tf=min(fract(tq),1.-fract(tq)); float ck=mod(ti.x+ti.y,2.), gr2=smoothstep(.022,.008,min(tf.x,tf.y))*smoothstep(20.,8.,dist), sc=smoothstep(.60,.75,fbm(p*vec2(.7,.25)+9.));
	al=mix(.30,.17,ck)*(.88+.24*h21(ti))*(1.-.35*gr2)*(1.-.30*sc); tint=mix(vec3(1.,.99,.90),vec3(.62,.86,.78),ck); wet=.80-.45*sc;
	#else
	paint=max(paint,step(abs(ax-4.6),.07));
	paint=max(paint,step(9.6,ax)*step(ax,15.)*step(abs(mod(p.y,3.)-1.5),.06));
	paint=max(paint,step(abs(ax-15.),.06));
	#endif
	float fr=(${ Z0.toFixed( 1 ) }-p.y)/${ DZ.toFixed( 1 ) }; float ri=floor(fr+.5); float dz=(fr-ri)*${ DZ.toFixed( 1 ) }; // metres past the row
	if(ri>=0. && ri<float(ROWS) && abs(dz)<1.7 && ax<3.6){ 
		#ifdef PIER
		vec2 q=vec2(p.x/5.9+.5,(ri+.5-dz/3.4)/float(ROWS)); q.x=clamp(q.x,0.,1.);
		#elif defined(LAB)
		vec2 q=vec2(clamp(p.x/4.2+.5,0.,1.),(ri+.5-dz/2.5)/float(ROWS)); if(abs(dz)>1.2) q.x=0.;
		#else
		vec2 q=vec2(p.x/7.2+.5,(ri+.5-dz/3.4)/float(ROWS));
		#endif
		float t=texture2D(tNum,vec2(q.x,1.-q.y)).r; paint=max(ax<.4?paint*step(1.2,abs(dz)):paint,t); if(t>.4) tint=vec3(1.,.98,.95); }
	#if !defined(ROAD) && !defined(PIER) && !defined(LAB)
	if(p.y<${ ( FRONT_Z + 7 ).toFixed( 1 ) }) { al=.12+.03*mid; paint=0.; }
	#endif
	#ifdef LAB
	paint*=.6+.4*worn; al=mix(al,.018,paint); tint=mix(tint,vec3(1.),paint);
	#else
	paint*=.35+.65*worn; wet*=1.-paint*.85; al=mix(al,.40,paint);
	al*=mix(1.,.42,wet*.9);
	#endif
	#ifdef PIER
	al=mix(al,.003,gap); dirt=.62*(1.-wet)+.3*gap;
	#endif
	vec3 V=normalize(cameraPosition-vP), sp;
	vec2 bump=vec2(fine-.5,gr-.5)*fade;
	#ifdef LAB
	bump*=.25; paint*=.4;
	#endif
	vec3 N=normalize(vec3(bump.x*(.35+dirt*1.2)*(1.-wet),1.,bump.y*(.35+dirt*1.2)*(1.-wet)));
	vec3 c=vec3(al)*tint*.318*surfaceLight(vP,N,V,0.,sp);
	// what the wet surface shows of the lot
	vec2 uv=vM.xy/vM.w; float rip=(n2(p*2.2+uTime*.25)-.5)*wet+(mid-.5)*(1.-wet)*1.6;
	uv.x+=rip*.010; float spread=mix(.050,.007,wet), lod=mix(3.6,.4,wet); vec3 m=vec3(0.); float w=0.;
	for(int i=-3;i<=3;i++){ float k=1.-abs(float(i))/4.; m+=textureLod(tMir,uv+vec2((h21(p*9.+float(i))-.5)*.006*(1.-wet),(float(i)+bump.x)*spread*.5+rip*.02),lod).rgb*k; w+=k; }
	float fz=.03+.97*pow(clamp(1.-V.y,0.,1.),4.2);
	c+=m/w*fz*mix(.34,1.,wet)*(1.-.75*paint)*(1.-.93*dirt);
	gl_FragColor=vec4(min(c,vec3(40.)),1.);
}`;

// the blank wall above the lobby, where the shadows fall
export const WALL_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP,vN; uniform sampler2D tSil,tScale; uniform float uShadow,uGrow; uniform vec2 uAb;
float sil(float x,float ab){ vec2 q=vec2((vP.x-x)/(7.6*uGrow)+.5,(vP.y-6.5)/(6.4*ab*uGrow)); if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) return 0.;
	return textureLod(tSil,q,1.2).r*.6+textureLod(tSil,q,3.2).r*.4; }
void main(){
	vec3 sp; vec3 N=vec3(0.,0.,1.); vec2 p=vP.xy; float a=.46-.16*fbm(p*vec2(.35,.12))-.10*fbm(vec2(p.x*2.6,p.y*.25));
	a*=1.-.35*smoothstep(.03,.0,min(abs(mod(p.x+22.,5.5)-2.75),abs(mod(p.y+.2,3.4)-1.7)));
	float s=max(sil(-3.8,uAb.x),sil(3.8,uAb.y))*uShadow;
	vec2 q=vec2((vP.x+22.)/44.,(vP.y-5.1)/1.25); if(q.y>0.&&q.y<1.) a=mix(a,.03,texture2D(tScale,q).r*.95);
	gl_FragColor=vec4(vec3(a,a*.98,a*.94)*.318*surfaceLight(vP,N,vec3(0.,0.,1.),0.,sp)*(1.-.93*s),1.);
}`;

// lobby glass: fogged from inside, with the marks each knock leaves
export const GLASS_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP; varying vec2 vUv; uniform sampler2D tMarks,tInside; uniform float uShape,uWash,uWashA,uSteam,uPalm; uniform vec2 uPalmAt;
void main(){
	#ifdef PIER
	{ float m=texture2D(tMarks,vUv).r, e=uWash-vUv.x-.05*n2(vec2(vUv.y*9.,uTime*.4))-.025*n2(vec2(vUv.y*31.,uTime)), w=smoothstep(0.,.03,e)*uWashA*smoothstep(0.,.12,vUv.y)*smoothstep(1.,.88,vUv.y), foam=smoothstep(.0,.012,e)*smoothstep(.07,.012,e)*uWashA;
	vec3 V=normalize(cameraPosition-vP), sp, N=normalize(vec3((n2(vP.xz*5.+uTime*vec2(1.6,.4))-.5)*.5*(w+.15),1.,(n2(vP.zx*5.+uTime)-.5)*.5*(w+.15)));
	vec3 l=surfaceLight(vP,N,V,1.3,sp), refl=(uAmb+uAmbTop)*2.+SODIUM*rowNear(vP.z)*uLampI*.0009; float fr=.04+.96*pow(clamp(1.-V.y,0.,1.),4.);
	gl_FragColor=vec4(vec3(.0025)+(min(sp,vec3(.10))*w+min(sp,vec3(.035))*m*(1.-w)+refl*fr*max(m*.35,w))+foam*l*.12,max(max(m*.90,w*.50),foam*.8)); return; }
	#endif
	#ifdef HALL
	{ vec4 m=texture2D(tMarks,vUv); vec2 e=min(vUv,1.-vUv); float n=fbm(vP.xy*vec2(5.,3.)), fine=n2(vP.xy*160.), run=smoothstep(.72,.80,n2(vec2(vP.x*38.,vP.y*1.3+uTime*.05)))*smoothstep(.2,.7,n); // steam, and the runs in it
	float st=clamp((.80+.30*(n-.5)-.35*run)*uSteam,0.,1.); float mk=smoothstep(.10,.55,m.r); st*=1.-uPalm*smoothstep(.95,.60,length((vUv-uPalmAt)*vec2(1.9,1.)*2.2+(n-.5)*.35));
	vec3 sp, l=surfaceLight(vP+vec3(0.,0.,.25),vec3(0.,0.,1.),normalize(cameraPosition-vP),0.,sp); gl_FragColor=vec4(mix(l*(.040+.010*fine),l*.002,mk),max(st*.93*(1.-mk),mk*.80*uSteam)); return; }
	#endif
	float n=fbm(vP.xy*vec2(1.4,1.0)), top=smoothstep(0.,1.2,vP.y);
	float frost=.62+.22*n; vec4 mk=texture2D(tMarks,vUv); frost=mix(frost,.10,mk.g);
	vec3 c=COLD*uLobby*(.44+.16*top)*(.7+.5*n);
	#ifdef ROAD
	float sx=abs(mod(vP.x+.89,1.7778)-.889), strap=smoothstep(.045,.02,sx); frost=min(.93,.80+.14*n); frost=mix(frost,.30,mk.g);
	c=vec3(.93,.98,.94)*uLobby*(.36+.20*top)*(.72+.42*n)*(1.-.10*smoothstep(.0,.5,sx)); c*=1.-.72*strap; c*=1.-.35*smoothstep(1.9,1.2,vP.y)*n;
	#endif
	#ifdef ROAD
	float a=frost*.24;
	#else
	float a=frost*.50;
	#endif
	c=mix(c,vec3(.006,.010,.012),mk.r*.96); a=max(a,mk.r*.97);
	gl_FragColor=vec4(c,a);
}`;

export const VISITOR_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP,vN,vC; uniform float uReveal,uSil;
void main(){
	if(uSil>.5){ gl_FragColor=vec4(1.); return; }
	#if ( defined(PIER) || defined(INDOOR) ) && !defined(STATUE)
	if(h21(gl_FragCoord.xy+floor(uTime*30.)*7.)>=uReveal) discard; // nothing to see until it is named
	#endif
	vec3 V=normalize(cameraPosition-vP), N=dot(vN,vN)>1e-6?normalize(vN):V, sp; vec3 c=vC*.318*surfaceLight(vP,N,V,.35,sp)*2.9+vC*.22+sp;
	float rim=pow(clamp(1.-dot(N,V),0.,1.),3.); c+=vec3(.28,.36,.5)*rim*.18;
	#ifdef STATUE
	gl_FragColor=vec4(mix(vec3(.0016)+rim*(uAmb+uAmbTop)*1.2+min(sp,vec3(.10))*.05,c,uReveal),1.); return;
	#endif
	vec3 L=uCamP+vec3(.10,.14,0.)-vP; float d2=dot(L,L); L/=sqrt(d2); float eye=step(.2,vC.r)*step(vC.r,.6)*step(vC.g,.1);
	float hl=pow(max(dot(N,normalize(L+V)),0.),420.)*eye, wet=pow(max(dot(N,normalize(L+V+vec3(.5,.6,0.))),0.),26.);
	vec3 dark=vec3(.0010)+HALIDE*uTorch*((rim*.026+wet*.022)/max(d2,2.5)+hl*.26/sqrt(max(d2,2.)));
	gl_FragColor=vec4(mix(dark,c,uReveal),1.);
}`;

// ---------- the pier ----------

const SWELL = /* glsl */`
float swell(vec2 p,float t,float k,out vec2 g){
	g=vec2(0.); float h=0.; vec2 d; float a;
	d=vec2(.12,.993); a=dot(p,d)*.21+t*.95; h+=sin(a)*.42*k; g+=d*cos(a)*.088*k;
	d=vec2(-.46,.888); a=dot(p,d)*.43+t*1.32; h+=sin(a)*.17*k; g+=d*cos(a)*.073*k;
	d=vec2(.71,.704); a=dot(p,d)*.92+t*1.9; h+=sin(a)*.07; g+=d*cos(a)*.064;
	d=vec2(-.83,.557); a=dot(p,d)*1.9+t*2.8; h+=sin(a)*.03; g+=d*cos(a)*.057; return h;
}`;
export const WATER_VERT = SWELL + /* glsl */`uniform float uTime,uSwell; varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec2 g; w.y+=swell(w.xz,uTime,uSwell,g); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const WATER_FRAG = LIGHTS + SURFACE + SWELL + /* glsl */`
uniform float uSwell; varying vec3 vP;
void main(){
	vec2 g; swell(vP.xz,uTime,uSwell,g); float dist=length(cameraPosition-vP), f=1./(1.+dist*.05);
	g+=(vec2(n2(vP.xz*1.6+uTime*.7),n2(vP.zx*1.6-uTime*.6))-.5)*.34*f+(vec2(n2(vP.xz*5.3+uTime*1.3),n2(vP.zx*5.3-uTime))-.5)*.30*f;
	vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(cameraPosition-vP), sp, R=reflect(-V,N); vec3 l=surfaceLight(vP,N,V,0.,sp);
	float fr=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);
	// each lamp lays a broken path of light on the water
	vec3 c=l*vec3(.010,.014,.016); for(int r=0;r<ROWS;r++){ float k=uRow[r]; if(k<.004) continue; for(int s=0;s<2;s++){ vec3 L=lampAt(r,s)-vP; float d2=dot(L,L); c+=SODIUM*k*uLampI*pow(max(dot(R,L/sqrt(d2)),0.),90.)*.55/(d2+30.); } }
	{ vec3 L=uFloodP-vP; float d2=dot(L,L); c+=HALIDE*uFlood*pow(max(dot(R,L/sqrt(d2)),0.),90.)*.5/(d2+30.); }
	c+=fr*((uAmb+uAmbTop)*1.5+DAWN*uSun*(.22*pow(max(dot(R,SUND),0.),6.)+1.6*pow(max(dot(R,SUND),0.),90.)+9.*pow(max(dot(R,SUND),0.),900.)));
	float crest=smoothstep(.62,.86,n2(vP.xz*.42+uTime*.16)*.6+n2(vP.xz*2.3-uTime*.3)*.4+max(-g.y,0.)*.9*uSwell); c+=l*crest*.075;
	gl_FragColor=vec4(min(c,vec3(30.)),1.);
}`;
// white paint on the boards
export const PAINT_FRAG = LIGHTS + SURFACE + /* glsl */`varying vec3 vP; varying vec2 vUv; uniform sampler2D uMap; void main(){ float t=texture2D(uMap,vUv).r; vec3 sp; float worn=.55+.45*smoothstep(.3,.55,n2(vP.xz*9.)); if(t<.1) discard; gl_FragColor=vec4(vec3(.42)*.318*surfaceLight(vP,vec3(0.,1.,0.),normalize(cameraPosition-vP),0.,sp),t*worn); }`;
// a wet print: darker than the wood, and it catches the light. aRow is how wet it still is
export const PRINT_FRAG = LIGHTS + SURFACE + /* glsl */`varying vec3 vP; varying vec2 vUv; varying float vRow; uniform sampler2D uMap; void main(){
	float t=texture2D(uMap,vUv).r*vRow; if(t<.04) discard; vec3 V=normalize(cameraPosition-vP), sp, N=normalize(vec3((n2(vP.xz*17.)-.5)*.35,1.,(n2(vP.zx*17.)-.5)*.35)); surfaceLight(vP,N,V,1.2,sp);
	float fr=.05+.95*pow(clamp(1.-V.y,0.,1.),3.); gl_FragColor=vec4(vec3(.001)+(min(sp,vec3(.010))+(SODIUM*rowNear(vP.z)*uLampI*.00012+(uAmb+uAmbTop)*.9)*fr)*t,t*.95); }`;
export const SPRAY_VERT = LIGHTS + /* glsl */`attribute vec3 aV; uniform float uBurst; uniform vec3 uFrom; varying vec3 vL; varying float vA; void main(){ float t=uBurst; vec3 p=uFrom+position+aV*t+vec3(0.,-4.9*t*t,0.); p.xz+=aV.xz*t*.3; vA=smoothstep(3.,1.2,t)*step(-.4,p.y+2.);
	vec3 l=(uAmb+uAmbTop)*6.; for(int r=0;r<ROWS;r++){ float k=uRow[r]; if(k<.004) continue; for(int s=0;s<2;s++){ vec3 L=lampAt(r,s)-p; l+=SODIUM*k*uLampI/(dot(L,L)+3.); } } { vec3 L=uFloodP-p; l+=HALIDE*uFlood/(dot(L,L)+3.); } l+=HALIDE*uTorch*.05; vL=l;
	vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float big=step(.93,h11(position.x*91.)); vA*=mix(1.,.16,big); gl_PointSize=clamp(mix(2.4+5.*h11(position.z*57.),46.,big)*7./max(-v.z,.5),1.2,90.); }`;
export const SPRAY_FRAG = /* glsl */`varying vec3 vL; varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float a=smoothstep(1.,.1,dot(q,q))*vA; gl_FragColor=vec4(vL*a*.075,a); }`;

// The thing on the pier, when water is running down it: one skin around the whole skeleton, found by stepping along the view ray.
// bones: [ atom, atom, radius, radius ]
export const BODY_VERT = /* glsl */`varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const BODY_FRAG = ( bones, count, parts ) => LIGHTS + SURFACE + /* glsl */`
varying vec3 vP; uniform mat4 projectionMatrix; uniform float uWater,uReveal; uniform vec4 uAtoms[${ count }]; uniform vec4 uBall;
${ parts ? 'uniform vec3 uJA[4], uJB[4]; uniform float uJr;' : '' }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 e=b-a, q=p-a; float h=clamp(dot(q,e)/max(dot(e,e),1e-5),0.,1.); return length(q-e*h)-mix(r0,r1,h); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float body(vec3 p){ float s=uAtoms[0].w, d=9.;
${ parts ? parts.map( list => `	{ float q=9.; ${ list.map( ( [ a, b, r, w ] ) => `q=smin(q,cap(p,uAtoms[${ a }].xyz,uAtoms[${ b }].xyz,${ r.toFixed( 3 ) }*s,${ w.toFixed( 3 ) }*s),.24*s);` ).join( ' ' ) } d=min(d,q); }` ).join( '\n' ) + '\n	if(uJr>.002) for(int j=0;j<4;j++) d=smin(d,cap(p,uJA[j],uJB[j],uJr*s,uJr*s),.16*s);' :  bones.map( ( [ a, b, r, q ] ) => `	d=smin(d,cap(p,uAtoms[${ a }].xyz,uAtoms[${ b }].xyz,${ r.toFixed( 3 ) }*s,${ q.toFixed( 3 ) }*s),${ count === 21 ? '.42' : '.24' }*s);` ).join( ' ' ) }
	return d; }
void main(){
	vec3 ro=cameraPosition, rd=normalize(vP-ro); float b=dot(uBall.xyz-ro,rd), h=uBall.w*uBall.w-(dot(uBall.xyz-ro,uBall.xyz-ro)-b*b); if(h<0.) discard; h=sqrt(h);
	float t=max(b-h,.15), e=b+h, d=1.; for(int i=0;i<44;i++){ d=body(ro+rd*t); if(d<.006||t>e) break; t+=d*.92; } if(d>.03) discard;
	vec3 p=ro+rd*t; const vec2 q=vec2(.012,-.012); vec3 N=normalize(q.xyy*body(p+q.xyy)+q.yyx*body(p+q.yyx)+q.yxy*body(p+q.yxy)+q.xxx*body(p+q.xxx)), V=-rd, sp;
	#ifdef INDOOR
	// indoors it has a skin: nearly black, damp, creased, with the light sliding off its edges
	{ if(h21(gl_FragCoord.xy*1.3+fract(uTime)*61.)<uReveal*1.02) discard; float cr=n3(p*13.)*.5+n3(p*31.)*.5; N=normalize(N+(vec3(n3(p*17.),n3(p*17.+9.),n3(p*17.+21.))-.5)*.42); vec3 l=surfaceLight(p,N,V,.5,sp); float rim=pow(clamp(1.-dot(N,V),0.,1.),2.6);
	vec3 c=l*mix(.0024,.0075,cr)*vec3(1.,.92,.86)+min(sp,vec3(.10))*.13+SODIUM*rowNear(p.z)*uLampI*rim*.0016*inHall(p)+(uAmb+uAmbTop)*rim*.5;
	#ifdef LAB
	c=l*mix(.007,.022,cr)*vec3(1.,.94,.88)+min(sp,vec3(.12))*.20+(c-l*mix(.0024,.0075,cr)*vec3(1.,.92,.86));
	#endif
	vec4 k=projectionMatrix*viewMatrix*vec4(p,1.); gl_FragDepth=clamp(k.z/k.w*.5+.5,0.,1.); gl_FragColor=vec4(c,1.); }
	#else
	// streams running down it, and a film that shows most at the edges
	float lat=atan(N.x,N.z)*1.6+(p.x+p.z)*2.2, run=n2(vec2(lat*2.6,p.y*1.15+uTime*3.8))*.55+n2(vec2(lat*7.,p.y*2.6+uTime*6.5))*.45, rim=pow(clamp(1.-dot(N,V),0.,1.),1.8);
	float a=(rim*1.15+smoothstep(.44,.70,run)*.80)*uWater*(1.-uReveal); if(a<.36+.20*h21(gl_FragCoord.xy*1.7+fract(uTime)*61.)) discard;
	N=normalize(N+(vec3(n2(p.xy*11.+uTime*2.),n2(p.yz*11.+uTime*3.),n2(p.zx*11.))-.5)*.75); vec3 l=surfaceLight(p,N,V,1.4,sp);
	vec3 c=l*.045+min(sp,vec3(.9))*1.5+(SODIUM*rowNear(p.z)*uLampI*.0022+(uAmb+uAmbTop)*3.+HALIDE*min(uFlood*.00045,.10)+DAWN*uSun*.25)*(.18+rim);
	vec4 k=projectionMatrix*viewMatrix*vec4(p,1.); gl_FragDepth=clamp(k.z/k.w*.5+.5,0.,1.); gl_FragColor=vec4(c,1.);
	#endif
}`;


// ---------- the motel ----------

// carpet, with the row numbers woven into it
export const CARPET_FRAG = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP; uniform sampler2D tNum;
void main(){
	vec2 p=vP.xz; float ax=abs(p.x), dist=length(cameraPosition-vP), f=1./(1.+dist*.12), pile=n2(p*210.)*f+.5*(1.-f), worn=smoothstep(.95,.15,ax+(fbm(p*1.3)-.5)*.9);
	vec3 red=vec3(.150,.020,.018), navy=vec3(.022,.026,.050), gold=vec3(.34,.21,.075), c=red;
	if(p.y>-164.05){
		// a lattice of diamonds with a dot in each, and a border down both sides
		vec2 q=vec2(p.x,p.y)/.42; vec2 r=vec2(q.x+q.y,q.x-q.y)*.5, k=abs(fract(r)-.5); float ln=smoothstep(.055,.03,.5-max(k.x,k.y)), dot_=smoothstep(.17,.13,length(k)); float aa=smoothstep(24.,9.,dist);
		c=mix(red,navy,step(.5,fract((floor(r.x)+floor(r.y))*.5))*.75); c=mix(c,gold*.55,max(ln*.8,dot_)*aa+.10*(1.-aa));
		float b=smoothstep(1.34,1.36,ax); c=mix(c,navy,b); c=mix(c,gold*.7,smoothstep(.022,.012,abs(ax-1.42))+smoothstep(.016,.008,abs(ax-1.50)));
		float fr=(${ Z0.toFixed( 1 ) }-p.y)/${ DZ.toFixed( 1 ) }, ri=floor(fr+.5), dz=(fr-ri)*${ DZ.toFixed( 1 ) };
		if(ri>=0.&&ri<float(ROWS)&&abs(dz)<.92&&ax<1.32){ float bd=smoothstep(.90,.86,abs(dz))*smoothstep(1.30,1.26,ax); c=mix(c,navy*.8,bd); c=mix(c,gold,bd*(smoothstep(.80,.82,abs(dz))*smoothstep(.86,.84,abs(dz))));
			float t=texture2D(tNum,vec2(p.x/2.9+.5,1.-(ri+.5-dz/1.72)/float(ROWS))).r; c=mix(c,vec3(.80,.62,.33),t*bd); }
		c=mix(c,vec3(dot(c,vec3(.4)))*vec3(1.05,.95,.85)+.012,worn*.38);
	} else { c=vec3(.10,.095,.09)*(.7+.6*n2(p*34.)); }
	c*=.62+.76*pile; c*=1.-.45*smoothstep(.60,.72,fbm(p*.55+3.)); // old stains
	vec3 sp; gl_FragColor=vec4(c*.318*surfaceLight(vP,vec3(0.,1.,0.),normalize(cameraPosition-vP),0.,sp),1.);
}`;
// a mirror on the wall. One at a time is live: the one you can see. uOn is 0 for the rest, which are too far off to show more than a glow
export const MIRROR_VERT = /* glsl */`varying vec3 vP,vN; varying vec2 vUv; varying vec4 vM; uniform mat4 uMirM; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vUv=uv; vN=mat3(modelMatrix)*normal; vM=uMirM*w; gl_Position=projectionMatrix*viewMatrix*w; }`;
export const MIRROR_SURF = LIGHTS + SURFACE + /* glsl */`
varying vec3 vP,vN; varying vec2 vUv; varying vec4 vM; uniform sampler2D tMir; uniform float uOn,uSteel; uniform vec3 uTint;
void main(){
	vec2 uv=vM.xy/vM.w, e=min(vUv,1.-vUv); vec3 V=normalize(cameraPosition-vP), N=normalize(vN), sp, l; vec2 s=vec2(vP.x+vP.z,vP.y); float n=fbm(s*2.6), m;
	uv+=(vec2(n2(s*3.1),n2(s*3.1+7.))-.5)*.006; vec3 c=vec3(0.);
	if(uOn>.5){ if(uSteel>.5){ float w=0.; for(int i=-4;i<=4;i++){ float k=1.-abs(float(i))/5.; c+=textureLod(tMir,uv+vec2((n2(vec2(s.x*190.,1.))-.5)*.0016,float(i)*.0020),.0).rgb*k; w+=k; } c/=w; } else c=textureLod(tMir,uv,0.).rgb; }
	else c=(SODIUM*rowNear(vP.z)*uLampI*.0016+(uAmb+uAmbTop));
	l=surfaceLight(vP+N*.3,N,V,0.,sp);
	if(uSteel>.5){ c=c*vec3(1.10,1.08,1.08)+l*.010*(.7+.6*n2(vec2(s.x*240.,s.y*2.))); }
	else { float edge=min(e.x*2.2,e.y*3.2), rot=smoothstep(.16,.0,edge+(n-.5)*.20), sp_=smoothstep(.70,.80,n2(s*9.)*.6+n2(s*23.)*.4)*smoothstep(.5,.1,edge); c=c*uTint*(1.-.80*max(rot,sp_))+l*(.0035+.010*rot)+l*.0025*n; } // old silver: it goes black from the edges in
	gl_FragColor=vec4(min(c,vec3(40.)),1.);
}`;
// a television. mode 0: off. 1: static. 2: a picture from the hall
export const TV_FRAG = LIGHTS + /* glsl */`varying vec2 vUv; uniform sampler2D tMir; uniform float uTv; void main(){
	vec2 p=vUv*2.-1.; vec2 u=p*(1.+.07*dot(p.yx,p.yx))*.5+.5; float v=smoothstep(1.02,.90,max(abs(p.x),abs(p.y))), fr=floor(uTime*30.), ln=floor(u.y*150.); vec3 c;
	if(uTv<.5) c=vec3(.004); else if(uTv<1.5){ float s=h21(vec2(floor(u.x*190.),ln)+fr*13.7); c=vec3(.75,.88,1.)*(s*s*1.5+.10+.4*smoothstep(.10,.0,abs(fract(u.y+uTime*.31)-.5))); }
	else { u.x+=(h21(vec2(ln,fr))-.5)*.006; vec3 q=texture2D(tMir,u).rgb; q=q/(q+.55)*1.9; float y=dot(q,vec3(.35,.5,.15)); c=mix(vec3(y),q,.55)*vec3(.82,.95,1.12)*1.25+h21(vec2(floor(u.x*190.),ln)+fr*3.1)*.09; }
	c*=.72+.28*sin(vUv.y*150.*6.283); gl_FragColor=vec4(c*v*1.5,1.); }`;
// a bar of light, seen through the hole in its ring
export const BAR_FRAG = /* glsl */`varying vec2 vUv; uniform float uK; void main(){ vec2 p=abs(vUv*2.-1.); float a=smoothstep(1.,.55,p.x)*smoothstep(1.,.93,p.y); gl_FragColor=vec4(vec3(.80,.94,1.)*uK*a,a); }`;


// ---------- the lab ----------

// a gas flame, standing on a burner. uK: how tall it is, 0 is out
export const FLAME_VERT = /* glsl */`varying vec2 vUv; uniform float uK; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position.x,(position.y+.5)*max(uK,.0001),position.z,1.); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const FLAME_FRAG = LIGHTS + /* glsl */`varying vec2 vUv; uniform float uK; void main(){ if(uK<.004) discard; float y=vUv.y, w=(n2(vec2(y*4.-uTime*6.,uTime*1.3))-.5)*.22*y, x=abs(vUv.x*2.-1.+w), tip=1.-.06*n2(vec2(uTime*7.,3.));
	float outer=smoothstep(.02,.14,(1.-pow(y/tip,1.7))*.55*smoothstep(0.,.10,y+.05)-x), inner=smoothstep(.0,.07,(1.-pow(y/.42,1.6))*.30-x)*step(y,.42), edge=outer*(1.-smoothstep(.0,.20,(1.-pow(y/tip,1.7))*.55-x));
	vec3 c=vec3(.10,.24,1.)*outer*.85+vec3(.25,.45,1.)*edge*1.1+vec3(.30,.95,1.)*inner*2.6; float a=clamp(outer*.75+inner,0.,1.); gl_FragColor=vec4(c*1.6*a,a*.6); }`;
// a sheet of glass you only notice when something is behind it
export const SASH_FRAG = LIGHTS + /* glsl */`varying vec3 vP,vN; varying vec2 vUv; void main(){ vec3 V=normalize(cameraPosition-vP); float f=.03+.97*pow(clamp(1.-abs(dot(normalize(vN),V)),0.,1.),5.), s=smoothstep(.45,.75,fbm(vP.zy*vec2(3.,1.2))); vec3 c=(SODIUM*rowNear(vP.z)*uLampI*.0055+uAmb+uAmbTop)*(f*3.+.10*s); gl_FragColor=vec4(c,.10+.16*s+f*.5); }`;
