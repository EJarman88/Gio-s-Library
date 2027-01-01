"""Build Gio's rigged GLB from hand-authored profiles. Run from repository root with numpy."""
import json,struct,math,random
from math import pi,sin,cos
import numpy as np
random.seed(11)
doc=dict(asset=dict(version='2.0',generator='Gio character workshop'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],accessors=[],bufferViews=[],animations=[],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.78))])
blob=bytearray()
def buf(data,kind='VEC3',dtype='f'):
    a=np.asarray(data,dtype=dtype)
    while len(blob)%4:blob.append(0)
    i=len(doc['accessors'])
    doc['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes))
    info=dict(bufferView=i,componentType={'f':5126,'H':5123,'B':5121}[dtype],count=len(a),type=kind)
    if kind in ['VEC3','SCALAR'] and dtype=='f':
        info.update(min=np.atleast_1d(a.min(0)).tolist(),max=np.atleast_1d(a.max(0)).tolist())
    doc['accessors'].append(info)
    blob.extend(a.tobytes())
    return i
nodes=doc['nodes'];origins={};ids={}
def bone(name,parent,x,y,z):
    ids[name]=i=len(nodes);origins[name]=np.array([x,y,z],float)
    nodes.append(dict(name=name,children=[],translation=(origins[name]-origins.get(parent,0)).tolist()))
    (nodes[ids[parent]]['children'] if parent else doc['scenes'][0]['nodes']).append(i)
bone('hips',None,0,.89,0);bone('spine','hips',0,1,0);bone('head','spine',0,1.49,0)
bone('eyes','head',0,1.687,.122);bone('jaw','head',0,1.61,.12)
for s in [-1,1]:
    bone('arm'+str(s),'spine',s*.214,1.384,0)
    bone('elbow'+str(s),'arm'+str(s),s*.268,1.12,0)
    bone('hand'+str(s),'elbow'+str(s),s*.276,.875,.028)
    bone('thigh'+str(s),'hips',s*.103,.9,0)
    bone('knee'+str(s),'thigh'+str(s),s*.11,.49,0)
inv=[]
for v in origins.values():
    m=np.eye(4);m[3,:3]=-v;inv.append(m.flatten())
doc['skins']=[dict(joints=list(ids.values()),inverseBindMatrices=buf(inv,'MAT4'),skeleton=0)]
verts=[];colors=[];tri=[];joints=[];weights=[]
def surface(rows,c):
    n=len(rows[0]);idx=len(verts)
    rgb=[int(c[i:i+2],16)/255 for i in (0,2,4)]
    for i,row in enumerate(rows):
        for j,v in enumerate(row):
            verts.append(v);colors.append(rgb)
            blend=0
            if joint.startswith('arm'):blend=max(0,min(1,(1.16-v[1])/.08))
            if joint.startswith('thigh'):blend=max(0,min(1,(.54-v[1])/.1))
            joints.append([ids[joint],ids[joint]+1 if blend else 0,0,0]);weights.append([1-blend,blend,0,0])
            if i:
                a=idx+(i-1)*n+j;b=idx+(i-1)*n+(j+1)%n
                tri.extend([[a,b,a+n],[b,b+n,a+n]])
def lathe(c,profile,n=16):
    surface([[(x+w*sin(t*2*pi/n),y,z+d*cos(t*2*pi/n)) for t in range(n)] for y,w,d,x,z in profile],c)
def oval(c,x,y,z,w,h,d,n=10,k=6):
    lathe(c,[(y+h*sin(a),w*cos(a),d*cos(a),x,z) for a in np.linspace(-pi/2,pi/2,k+1)],n)
def cord(c,points,r,n=6):
    rows=[];p=np.array(points);u=np.array([0.,0.,1.])
    for i,v in enumerate(p):
        f=p[min(i+1,len(p)-1)]-p[max(i-1,0)];f/=np.linalg.norm(f)
        if abs(f@u)>.98:u=np.eye(3)[np.argmin(abs(f))]
        b=np.cross(f,u);b/=np.linalg.norm(b);u=np.cross(b,f)
        rows.append([v+r*(u*cos(t*2*pi/n)+b*sin(t*2*pi/n)) for t in range(n)])
    surface(rows,c)
def ring(c,x,y,z,r,width):
    cord(c,[(x+r*cos(a),y+r*sin(a),z) for a in np.linspace(0,2*pi,29)],width)
def finish(name):
    v=np.array(verts);f=np.array(tri);a,b,c=v[f].transpose(1,0,2)
    normals=np.zeros_like(v)
    for col in f.T:np.add.at(normals,col,np.cross(b-a,c-a))
    lengths=np.linalg.norm(normals,axis=1);normals[lengths<1e-12]=[0,1,0]
    normals/=np.linalg.norm(normals,axis=1)[:,None]
    attr=dict(POSITION=buf(v),NORMAL=buf(normals),COLOR_0=buf(colors),JOINTS_0=buf(joints,'VEC4','B'),WEIGHTS_0=buf(weights,'VEC4'))
    doc['scenes'][0]['nodes'].append(len(nodes));nodes.append(dict(name=name,mesh=len(doc['meshes']),skin=0))
    doc['meshes'].append(dict(primitives=[dict(attributes=attr,indices=buf(f.flatten(),'SCALAR','H'),material=0)]))
    print(name,len(f))
    for l in [verts,colors,tri,joints,weights]:l.clear()
skin='642f1d';light='783d26';gold='e6ac46';hair='201718';grey='86796e';linen='f5e4c9';ink='1b1720'
joint='hips';oval(ink,0,.911,0,.195,.13,.126,16)
for s in [-1,1]:
    joint='thigh'+str(s)
    lathe('27232b',[(y,w,d,x*s,z) for y,w,d,x,z in [(.09,.081,.091,.114,0),(.135,.088,.1,.114,0),(.2,.072,.085,.114,0),(.45,.083,.092,.11,0),(.5,.085,.094,.11,.014),(.59,.082,.094,.108,0),(.86,.103,.114,.103,0),(.96,.092,.103,.099,0)]])
    oval('321e1c',s*.114,.08,.045,.09,.078,.16,14)
    oval('151220',s*.114,.029,.046,.092,.027,.165)
    joint='arm'+str(s)
    lathe(linen,[(y,w,d,x*s,z) for y,w,d,x,z in [(.85,.05,.046,.276,.03),(.923,.053,.05,.275,.022),(.95,.065,.066,.275,.018),(1.08,.072,.07,.27,.005),(1.14,.068,.075,.266,0),(1.31,.079,.083,.234,0),(1.396,.079,.078,.217,0),(1.457,.047,.057,.206,0),(1.465,0,0,.2,0)]])
    joint='elbow'+str(s);oval(gold,s*.327,.895,.031,.008,.012,.011)
    joint='hand'+str(s);oval(skin,.276*s,.819,.031,.044,.083,.057)
    for i in range(4):oval(light,s*.272,.76+abs(1-i)*.008,-.005+.024*i,.021,.057,.014,7,4)
    oval(light,s*.251,.816,.075,.022,.049,.023)
joint='spine'
oval(skin,0,1.49,0,.083,.127,.08)
oval(linen,0,1.426,.019,.155,.077,.094,16)
joint='head'
lathe(skin,[(y,w,d,0,z) for y,w,d,z in [(1.498,.043,.047,.035),(1.526,.082,.085,.023),(1.58,.113,.104,.012),(1.635,.139,.13,.002),(1.694,.137,.124,0),(1.77,.14,.13,-.006),(1.83,.117,.111,-.01),(1.875,.064,.07,-.01),(1.885,0,0,0)]],32)
for s in [-1,1]:
    oval(light,s*.14,1.643,-.002,.032,.057,.023)
    oval('472115',s*.15,1.645,.015,.014,.032,.011)

    joint='eyes'
    oval('ffe9ce',s*.056,1.687,.117,.031,.014,.01,14)
    oval('371b0e',s*.054,1.687,.127,.014,.014,.005)
    oval('100d11',s*.054,1.687,.131,.009,.011,.003)
    oval('ffffff',s*.054-.004,1.693,.136,.004,.004,.002,6,4)
    joint='head'
    cord(hair,[(s*x,y,z) for x,y,z in [(.021,1.728,.129),(.048,1.741,.125),(.071,1.745,.115),(.092,1.738,.102),(.103,1.729,.09)]],.007)
    ring(gold,s*.059,1.675,.145,.049,.0034)
    cord(gold,[(s*.107,1.681,.145),(s*.142,1.69,.065),(s*.146,1.682,-.01)],.003)
    oval(light,s*.021,1.636,.136,.017,.013,.016)
cord(gold,[(-.012,1.68,.146),(0,1.687,.151),(.012,1.68,.146)],.003)
oval(light,0,1.66,.126,.022,.046,.021)
oval('81432a',0,1.639,.146,.026,.02,.02)
# Swept, tied-back salt-and-pepper locs.
oval(hair,0,1.788,-.045,.15,.121,.131,20)
oval(hair,0,1.912,-.148,.113,.094,.102,14)
for i in range(8):
    x=(i-3.5)*.024
    cord(['322424','44332d','1f1919'][i%3],[(x,1.88,-.052),(x*1.15,1.96,-.069),(x,2.006-.003*(i-3.5)**2,-.125),(x,1.982,-.211),(x,1.917,-.232)],.016)
for j in range(21):
    t=(j-10)*.142;x=.142*sin(t);y=1.814-.117*abs(sin(t))**4;z=.108*cos(t)-.013
    c=[hair,'342828','5c5350',hair,'291d1a','645b53'][j%6]
    cord(c,[(x,y,z),(x*1.07,y+.052,z-.024),(x,1.903-.12*abs(sin(t))**3,-.019),(x*.48,1.913,-.126),(x*.68,1.957,-.17),(x*.79,1.911,-.223),(x*.86,1.777,-.197),(x*1.08,1.55+.13*sin(j*3),-.138)],.015,7)
lathe('514642',[(1.48,.008,.012,0,.059),(1.497,.073,.07,0,.048),(1.538,.105,.098,0,.027),(1.583,.114,.103,0,.01)],24)
for j in range(79):
    a=j*2*pi/79
    cord(random.choice([grey,'82766a','655954','796f69','928780']),[(.124*sin(a),1.637-.063*max(0,cos(a)),.109*cos(a)+.014),(.111*sin(a),1.554,.104*cos(a)+.023),(.081*sin(a),1.5+.038*abs(sin(a)),.084*cos(a)+.04),(.041*sin(a),1.49+.007*sin(j*4),.04*cos(a)+.055)],.006,5)
for s in [-1,1]:
    cord('42342e',[(0,1.619,.141),(s*.028,1.61,.139),(s*.057,1.603,.122),(s*.077,1.568,.102)],.011)
joint='jaw'
cord('401814',[(x,1.585+5.6*x*x,.137-6*x*x) for x in np.linspace(-.059,.059,13)],.011)
cord('fff1dc',[(x,1.589+5.1*x*x,.144-6*x*x) for x in np.linspace(-.052,.052,13)],.006)
finish('Gio')
for role,cloth,tie in [('storyteller','731e33','90263c'),('professor','9a6138','21716c'),('manager','243a4e','9a3e29'),('adventure','a67a47','386043'),('banker','18293d','285379'),('administrator','42303e','843e3e')]:
    joint='spine'
    lathe(cloth,[(y,w,d,0,z) for y,w,d,z in [(.896,.192,.141,0),(.953,.195,.145,0),(1.05,.17,.134,0),(1.22,.184,.133,0),(1.36,.219,.135,0),(1.426,.209,.107,0),(1.468,.089,.077,0)]],24)
    for s in [-1,1]:
        cord(gold,[(s*.115,1.451,.069),(s*.078,1.369,.128),(0,1.215,.134)],.005)
        oval(tie,s*.045,1.422,.143,.04,.036,.021)
        oval(gold,s*.053,1.426,.164,.008,.008,.004,6,4)
    oval(tie,0,1.427,.154,.022,.023,.022)
    for i in range(5):oval(gold,0,.973+i*.055,.14,.01,.01,.007,7,4)
    cord(gold,[(x,1.087-1.12*x+8*x*x,.14-2.4*x*x) for x in np.linspace(0,.141,14)],.0036)
    ring(gold,.123,1.115,.104,.025,.005)
    oval('f8daa1',.123,1.115,.103,.025,.025,.004)
    if role in ['manager','professor','banker','administrator']:
        for s in [-1,1]:
            joint='arm'+str(s)
            lathe(cloth,[(y,w,d,x*s,z) for y,w,d,x,z in [(.91,.062,.062,.275,.022),(.97,.071,.071,.275,.018),(1.1,.079,.078,.27,.004),(1.19,.078,.084,.254,0),(1.35,.091,.096,.228,0),(1.415,.079,.082,.214,0),(1.458,.053,.065,.2,0),(1.468,0,0,.19,0)]])
            joint='spine'
            cord('392e31',[(s*.137,1.435,.096),(s*.133,1.369,.12),(s*.106,1.328,.133),(s*.059,1.124,.135)],.015)
    if role=='adventure':
        joint='head'
        lathe('8f612d',[(1.81,.23,.21,0,0),(1.826,.231,.209,0,0),(1.844,.162,.155,0,0),(1.98,.16,.165,0,-.026),(2.025,.114,.132,0,-.031),(2.033,0,0,0,0)],24)
    if role=='banker':
        for i in range(-5,6):
            x=i*.027
            cord('847463',[(x,y,d*math.sqrt(1-(x/w)**2)+.002) for y,w,d in [(.92,.193,.143),(1.05,.17,.134),(1.22,.184,.133),(1.35,.217,.135)]],.0014,4)
    joint='hand1'
    # Bound book, ledger or tablet carried under the left hand.
    def cover(c,x,y,z,w,h,d):
        corners=[(-1,1),(1,1),(1,-1),(-1,-1)]
        surface([[(x+u*w*f,y+h*t,z+v*d*f) for u,v in corners] for t,f in [(-1,0),(-1,1),(1,1),(1,0)]],c)
    tablet=role in ('manager','administrator')
    cover('182029' if tablet else linen,.208,.81,.015,.023,.15,.095)
    for s in [-1,1]:cover(cloth,.208+.025*s,.81,.015,.004,.156,.105)
    cover(gold,.208,.81,-.087,.03,.155,.004)
    if tablet:cover('52727a',.238,.81,.015,.001,.139,.09)
    else:
        for y in [.68,.7,.918,.938]:cover(cloth,.208,y,-.092,.031,.005,.002)
    finish('outfit_'+role)
def clip(name,tracks):
    anim=dict(name=name,samplers=[],channels=[])
    for part,axis,values in tracks:
        key='scale' if axis=='blink' else 'rotation'
        samples=[]
        for t,angle in values:
            if key=='scale':samples.append([1,angle,1])
            else:
                q=[0.,0.,0.,cos(angle/2)];q['xyz'.index(axis)]=sin(angle/2);samples.append(q)
        sampler=dict(input=buf([t for t,_ in values],'SCALAR'),output=buf(samples,'VEC3' if key=='scale' else 'VEC4'))
        anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=ids[part],path=key)))
        anim['samplers'].append(sampler)
    doc['animations'].append(anim)
clip('idle',[('spine','x',[(0,0),(2,.021),(4,0),(6,.023),(8,0)]),('head','y',[(0,0),(2,.21),(4,0),(6,-.24),(8,0)]),('eyes','blink',[(0,1),(2.4,1),(2.47,.06),(2.57,1),(6,1),(6.07,.04),(6.16,1),(8,1)])])
for name,angle in [('wave',-2.26),('cheer',-2.72),('point',-.67),('oops',-.42)]:
    clip(name,[('arm-1','z',[(0,0),(.45,angle),(1.62,angle),(2,0)]),('elbow-1','x',[(0,0),(.48,-1.22 if name=='point' else -.41),(1.65,-.39),(2,0)]),('hand-1','z',[(0,0)]+[(.45+.15*j,.38*(-1)**j) for j in range(8)]+[(2,0)]),('head','z',[(0,0),(1,.2 if name=='oops' else -.11),(2,0)])])
clip('talk',[('jaw','x',[(j*.125,.064*(j%2)) for j in range(17)]),('head','x',[(0,0),(.7,.1),(1.6,-.07),(2,0)])])
clip('read',[('arm1','x',[(0,0),(.7,-.44),(3,-.44),(4,0)]),('elbow1','x',[(0,0),(.7,-1.46),(3,-1.46),(4,0)]),('head','x',[(0,0),(1,.38),(3,.38),(4,0)])])
for node in nodes:
    if node.get('children')==[]:del node['children']
while len(blob)%4:blob.append(0)
doc['buffers']=[dict(byteLength=len(blob))]
raw=json.dumps(doc,separators=(',',':')).encode()
raw+=b' '*(-len(raw)%4)
with open('models/gio.glb','wb') as f:
    f.write(struct.pack('<4sIII4s',b'glTF',2,len(raw)+len(blob)+28,len(raw),b'JSON')+raw+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
