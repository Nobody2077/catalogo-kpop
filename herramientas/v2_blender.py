"""Video demo v2 en Blender (Eevee). 1 unidad = 100 px de la página.
blender -b --factory-startup -P v2_blender.py -- prueba 60 200 ...   (cuadros sueltos a media resolución)
blender -b --factory-startup -P v2_blender.py -- final RESTO TOTAL   (reparte los cuadros entre procesos)"""
import bpy,sys,os,math,numpy as np
from mathutils import Matrix as M,Vector as V,Quaternion as Q
A=sys.argv[sys.argv.index('--')+1:];AQUI=os.path.dirname(os.path.abspath(__file__));D=os.path.join(AQUI,'..','demo','v2')
FPS=30;DUR=29.0;AZUL=(.0076,.0953,1);SOL=(1,.434,0);R=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection
fr=lambda t:t*FPS+1
# ---------- materiales
def mat(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;m.node_tree.nodes.clear();return m,m.node_tree.nodes,m.node_tree.links
def fisico(n,c,rug=.35,metal=0,emi=0):
    m,N,L=mat(n);p=N.new('ShaderNodeBsdfPrincipled');o=N.new('ShaderNodeOutputMaterial');L.new(p.outputs[0],o.inputs[0])
    p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rug;p.inputs['Metallic'].default_value=metal
    p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emi;return m
def pantalla(clip,n,ini,fuerza=1,vidrio=True):
    m,N,L=mat(clip);p=N.new('ShaderNodeBsdfPrincipled');o=N.new('ShaderNodeOutputMaterial');t=N.new('ShaderNodeTexImage');L.new(p.outputs[0],o.inputs[0])
    im=bpy.data.images.load(os.path.join(D,clip,'0001.jpg' if n>1 else '%04d.jpg'%-n));t.image=im
    if n>1:
        im.source='SEQUENCE';u=t.image_user;u.frame_start=int(fr(ini));u.frame_duration=n;u.use_auto_refresh=True;u.use_cyclic=False
    L.new(t.outputs[0],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=fuerza;p.inputs['Base Color'].default_value=(0,0,0,1)
    p.inputs['Roughness'].default_value=.12;p.inputs['Specular IOR Level'].default_value=.35 if vidrio else 0;return m
CUERPO=fisico('cuerpo',(.03,.034,.05),.28,.8);BORDE=fisico('borde',(.004,.004,.006),.2);BASE=fisico('base',(.11,.125,.17),.42,.55);TECLA=fisico('tecla',(.008,.009,.013),.6);BLANCO=fisico('blanco',(1,1,1),.4,0,.55);AZ=fisico('azul',AZUL,.35,0,.75);AZL=fisico('azul_lado',(.003,.035,.42),.4,0,.45)
def color_obj(n,a,b,f=1):   # a -> b según el canal rojo del color del objeto
    m,N,L=mat(n);e=N.new('ShaderNodeEmission');o=N.new('ShaderNodeOutputMaterial');i=N.new('ShaderNodeObjectInfo');s=N.new('ShaderNodeSeparateColor');x=N.new('ShaderNodeMix');x.data_type='RGBA'
    L.new(i.outputs['Color'],s.inputs[0]);L.new(s.outputs[0],x.inputs['Factor']);x.inputs[6].default_value=(*a,1);x.inputs[7].default_value=(*b,1);L.new(x.outputs[2],e.inputs[0]);e.inputs[1].default_value=f;L.new(e.outputs[0],o.inputs[0]);return m
LF=color_obj('letra',AZUL,(1,1,1));LL=color_obj('letra_lado',(.002,.02,.3),(.006,.075,.8));SF=color_obj('sol',SOL,SOL);SLd=color_obj('sol_lado',(.35,.12,0),(.35,.12,0))
def alfa(n):    # aro del clic: transparencia por el color del objeto
    m,N,L=mat(n);e=N.new('ShaderNodeEmission');t=N.new('ShaderNodeBsdfTransparent');x=N.new('ShaderNodeMixShader');o=N.new('ShaderNodeOutputMaterial');i=N.new('ShaderNodeObjectInfo');s=N.new('ShaderNodeSeparateColor')
    e.inputs[0].default_value=(.35,.5,1,1);L.new(i.outputs['Color'],s.inputs[0]);L.new(s.outputs[0],x.inputs[0]);L.new(t.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);m.surface_render_method='BLENDED';return m
ARO=alfa('aro')
def sombra(w,h,r):
    esc=40;p=.45;W,H=int((w+2*p)*esc),int((h+2*p)*esc);y,x=np.mgrid[0:H,0:W];x=np.abs((x+.5)/esc-w/2-p)-(w/2-r);y=np.abs((y+.5)/esc-h/2-p)-(h/2-r)
    d=np.hypot(np.maximum(x,0),np.maximum(y,0))+np.minimum(np.maximum(x,y),0)-r;a=np.clip(1-(d+.05)/p,0,1)**2*.6
    im=bpy.data.images.new('s',W,H,alpha=True);px=np.zeros((H,W,4),np.float32);px[...,3]=a;im.pixels.foreach_set(px.ravel());im.pack()
    m,N,L=mat('sombra');e=N.new('ShaderNodeEmission');e.inputs[1].default_value=0;t=N.new('ShaderNodeBsdfTransparent');x=N.new('ShaderNodeMixShader');o=N.new('ShaderNodeOutputMaterial');i=N.new('ShaderNodeTexImage');i.image=im
    L.new(i.outputs[1],x.inputs[0]);L.new(t.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);m.surface_render_method='BLENDED'
    return malla('sombra',[(-w/2-p,-h/2-p,0),(w/2+p,-h/2-p,0),(w/2+p,h/2+p,0),(-w/2-p,h/2+p,0)],[(0,1,2,3)],[m],uv=lambda v:(v.x/(w+2*p)+.5,v.y/(h+2*p)+.5))
# ---------- geometría
def malla(n,v,f,ms,idx=None,uv=None,suave=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);[me.materials.append(m) for m in ms]
    if idx:me.polygons.foreach_set('material_index',idx)
    if uv:
        l=me.uv_layers.new()
        for k in me.loops:l.data[k.index].uv=uv(me.vertices[k.vertex_index].co)
    if suave:me.polygons.foreach_set('use_smooth',[len(p)<9 for p in f])
    me.update();o=bpy.data.objects.new(n,me);C.objects.link(o);return o
def anillo(w,h,r,z,n=14):
    r=min(r,w/2,h/2);return [(sx*(w/2-r)+r*math.cos(a),sy*(h/2-r)+r*math.sin(a),z) for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for a in [math.pi/2*(q+i/n) for i in range(n+1)]]
def prisma(n,w,h,r,capas,ms,uv=None):   # capas=[(z,recorte)...] de abajo hacia arriba
    A=[anillo(w-2*c,h-2*c,r-c,z) for z,c in capas];k=len(A[0]);v=sum(A,[]);f=[tuple(range(k))[::-1],tuple(range(k*(len(A)-1),k*len(A)))]
    for a in range(len(A)-1):f+=[(a*k+i,a*k+(i+1)%k,(a+1)*k+(i+1)%k,(a+1)*k+i) for i in range(k)]
    return malla(n,v,f,ms,[len(ms)-1,0]+[len(ms)-1]*(len(f)-2),uv,True)
def aparato(tipo,Mx,m,esc=1):
    w,h,b,r={'cel':(3.9,8.44,.12,.5),'tab':(8.2,11.8,.32,.35),'lap':(14.4,9,.32,.18)}[tipo];g=.3 if tipo!='lap' else .22;Mx=Mx@M.Scale(esc,4)
    c=prisma('cuerpo',w+2*b,h+2*b,r+b,[(-g,.09),(-g+.07,.02),(-g+.12,0),(-.07,0),(-.02,.02),(0,.06)],[BORDE,CUERPO]);c.matrix_world=Mx
    p=malla('pantalla',anillo(w,h,r,.006),[tuple(range(60))],[m],uv=lambda v:(v.x/w+.5,v.y/h+.5));p.matrix_world=Mx
    if tipo=='lap':
        B=Mx@M.Translation((0,-h/2-b-.02,-.1))@M.Rotation(R(-76),4,'X')@M.Translation((0,-5,0))
        prisma('base',15.2,10,.5,[(-.45,.2),(-.3,0),(-.05,0),(0,.05)],[BASE,BASE]).matrix_world=B
        v=[];f=[]
        for j in range(5):
            for i in range(13):
                x=-6.45+i*1.0;y=3.6-j*.98;k=len(v);v+=[(x,y-.82,.02),(x+.86,y-.82,.02),(x+.86,y,.02),(x,y,.02)];f.append((k,k+1,k+2,k+3))
        malla('teclas',v,f,[TECLA]).matrix_world=B;prisma('panel',5,2.7,.2,[(0,0),(.015,.01)],[TECLA,TECLA]).matrix_world=B@M.Translation((0,-3.1,0))
    return Mx
# ---------- animación
def clave(o,ruta,L,inter='BEZIER',eas='AUTO',i=-1):
    for t,v in L:
        if i<0:setattr(o,ruta,v)
        else:getattr(o,ruta)[i]=v
        o.keyframe_insert(ruta,index=i,frame=fr(t))
    for fc in o.animation_data.action.fcurves:
        if fc.data_path==ruta and (i<0 or fc.array_index==i):
            for k in fc.keyframe_points:k.interpolation=inter;k.easing=eas
def visible(o,a,b=None):
    clave(o,'hide_render',[(0,True),(a,False)]+([(b,True)] if b else []),'CONSTANT')
def pieza(Mx,m,ancho,alto,x,y,w,h,r,sube,baja,z,fin=None,oprime=None):
    """botón con volumen: usa el MISMO video de la pantalla recortado, así cambia junto con ella"""
    W,H=ancho/100,alto/100;cx,cy=(x+w/2)/100-W/2,H/2-(y+h/2)/100;w/=100;h/=100;r/=100
    lado=m.copy();[setattr(n.inputs['Emission Strength'],'default_value',.5) for n in lado.node_tree.nodes if n.type=='BSDF_PRINCIPLED']
    o=prisma('pieza',w,h,r,[(0,0),(.88,0),(1,.025)],[m,lado],uv=lambda v:((v.x*.97+cx)/W+.5,(v.y*.97+cy)/H+.5) if v.z<.95 else ((v.x+cx)/W+.5,(v.y+cy)/H+.5))
    s=sombra(w,h,r);s.matrix_world=Mx@M.Translation((cx+.05,cy-.12,.012))
    o.matrix_world=Mx@M.Translation((cx,cy,.008));L=[(sube,.001),(sube+.35,z)]
    clave(o,'scale',[(sube,.001),(sube+.4,z)],'BACK','EASE_OUT',2)
    if oprime:clave(o,'scale',[(oprime-.07,z),(oprime+.03,z*.25)]+([(oprime+.25,z)] if not baja else []),'SINE','AUTO',2)
    if baja:clave(o,'scale',[(baja,z*.25 if oprime else z),(baja+.12,.001)],'SINE','AUTO',2)
    for q in (o,s):visible(q,sube,baja+.12 if baja else fin)
def cursor(Mx,L,clics,t0,t1,esc=.78,W=3.9,H=8.44):
    p=[(0,0),(.0,-1.0),(.24,-.79),(.4,-1.17),(.57,-1.1),(.41,-.73),(.72,-.72)];k=len(p);v=[(x,y,0) for x,y in p]+[(x,y,.16) for x,y in p]
    o=malla('cursor',v,[tuple(range(k,2*k)),tuple(range(k))[::-1]]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],[BLANCO]);Mc=Mx@M.Rotation(R(12),4,'X');o.matrix_world=Mc@M.Scale(esc,4)
    pos=lambda x,y,z:Mx@V((x/100-W/2,H/2-y/100,z));clave(o,'location',[(t,pos(x,y,z)) for t,x,y,z in L]);visible(o,t0,t1)
    for t,x,y,z in clics:
        n=48;v=[(math.cos(2*math.pi*i/n)*q,math.sin(2*math.pi*i/n)*q,0) for q in (.88,1) for i in range(n)]
        a=malla('aro',v,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],[ARO]);a.matrix_world=Mx@M.Translation((x/100-W/2,H/2-y/100,z))
        clave(a,'scale',[(t,(.15,)*3),(t+.45,(1.5*esc,)*3)],'CUBIC','EASE_OUT');clave(a,'color',[(t,(1,1,1,1)),(t+.18,(1,1,1,1)),(t+.45,(0,0,0,1))],'LINEAR');visible(a,t,t+.47)
FU=bpy.data.fonts.load(os.path.join(D,'bricolage800.ttf'))
def letra(s,tam,ext,ms,x=0,mide=False):
    c=bpy.data.curves.new('t','FONT');c.font=FU;c.body=s;c.size=tam;c.extrude=ext;c.space_character=.97;c.resolution_u=5;o=bpy.data.objects.new('t',c);C.objects.link(o);bpy.context.view_layer.update()
    xs=[b[0] for b in o.bound_box];r=(min(xs),max(xs))
    if mide:bpy.data.objects.remove(o);return r
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me.materials.clear();[me.materials.append(m) for m in ms]
    me.polygons.foreach_set('material_index',[0 if p.normal.z>.7 else 1 for p in me.polygons]);o=bpy.data.objects.new('t',me);C.objects.link(o);return o
def texto(s,Mx,tam,ext,ms,t0,t1,anima=True,paso=.045):
    for i,ch in enumerate(s):
        if ch==' ':continue
        x=letra(s[:i+1],tam,0,ms,mide=True)[1]-letra(ch,tam,0,ms,mide=True)[1];o=letra(ch,tam,ext,ms);B=Mx@M.Translation((x,0,0));o.matrix_world=B;t=t0+i*paso
        if anima:
            o.rotation_mode='QUATERNION';qf=B.to_quaternion();qi=qf@Q((1,0,0),R(-125))@Q((0,0,1),R(-14));p=B.translation
            clave(o,'rotation_quaternion',[(t,qi),(t+.42,qf)],'BACK','EASE_OUT');clave(o,'location',[(t,B@V((tam*.25,-tam*.75,-tam*.4))),(t+.36,p)],'CUBIC','EASE_OUT')
            clave(o,'color',[(t,(0,0,0,1)),(t+.16,(0,0,0,1)),(t+.6,(1,1,1,1))],'LINEAR')
        visible(o,t,t1)
# ---------- estaciones: cada pantalla es una parada del vuelo
def est(y,giro,inc,x=0,z=0):return M.Translation((x,y,z))@M.Rotation(R(giro),4,'Z')@M.Rotation(R(inc),4,'X')
T0=dict(inicio=.2,grupos=4.35,buscar=8.35,filtro=11.45,producto=15.1,compu=19.7,trio=24.5,fin=26.3)
E={'inicio':est(0,7,27),'grupos':est(34,-8,27),'buscar':est(68,7,27),'filtro':est(102,-7,27),'producto':est(136,8,27),'compu':est(186,0,72),'trio':est(250,0,74),'fin':est(300,-6,50)}
P={'inicio':pantalla('inicio',130,.2),'grupos':pantalla('grupos',125,4.35),'buscar':pantalla('buscar',96,8.35),'filtro':pantalla('filtro',110,11.45),'producto':pantalla('producto',112,15.1),'compu':pantalla('compu',150,19.7)}
def desde(t,f):      # el siguiente aparato aparece cuando el título anterior ya salió
    antes=set(C.objects);f();[visible(o,t) for o in set(C.objects)-antes]
for k,t in (('inicio',.001),('grupos',2.85),('buscar',6.65),('filtro',10.55),('producto',13.95)):desde(t,lambda:aparato('cel',E[k],P[k]))
desde(17.65,lambda:aparato('lap',E['compu'],P['compu']));aparato('lap',E['trio'],pantalla('compu',150,24.2))
aparato('tab',est(236,14,74,-2.6,-5.6),pantalla('tableta',95,24.4),.6);aparato('cel',est(235,-14,74,2.9,-5.9),pantalla('inicio',130,24.2),.68)
aparato('cel',E['fin'],pantalla('inicio',130,26.0))
# celulares de adorno
ad=[pantalla(c,-n,0,.26) for c,n in (('inicio',70),('filtro',60),('producto',5),('grupos',5),('filtro',105),('inicio',95))]
for j,y in enumerate((0,34,68,102,136,300)):
    for i,(x,dy,z,g,inc,e) in enumerate(((-7.4,12,-.6,24,46,1),(7.6,13,-.3,-24,44,1),(-13,17,.6,34,52,1.05),(13.2,17.5,.7,-34,52,1.05),(-6.2,22,.8,12,56,.9),(6.6,23,1.0,-12,56,.9))):aparato('cel',est(y+dy,g,inc,x,z),ad[(i+j)%6],e)
# piezas con volumen (medidas reales de la página)
g=T0['grupos'];cl_g=g+82/30
for i,x in enumerate((0,102,204)):pieza(E['grupos'],P['grupos'],390,844,x,241.66,84,84,42,g+1.0+i*.09,cl_g-.15,.42)
cursor(E['grupos'],[(g+1.7,360,520,1.3),(cl_g-.12,160,300,.62),(cl_g,157,296,.3),(cl_g+.12,160,300,.62),(cl_g+.8,330,560,1.4)],[(cl_g,144,283.7,.45)],g+1.7,g+4)
f=T0['filtro'];cl_f=f+74/30
pieza(E['filtro'],P['filtro'],390,844,192,247.5,95.4,44,22,f+1.65,None,.3,fin=T0['producto']+.2,oprime=cl_f)
for i,x in enumerate((16,201)):pieza(E['filtro'],P['filtro'],390,844,x,315.5,173,173,14,f+1.7+i*.1,cl_f-.24,.28)
cursor(E['filtro'],[(f+1.7,370,470,1.4),(cl_f-.12,262,280,.55),(cl_f,260,277,.24),(cl_f+.12,262,280,.55),(cl_f+.9,350,520,1.4)],[(cl_f,240,269.5,.34)],f+1.7,f+3.8)
p=T0['producto'];cl_p=p+2.5
pieza(E['producto'],P['producto'],390,844,16,526.66,358,54,27,p+1.85,None,.38,fin=T0['compu']+.3,oprime=cl_p)
cursor(E['producto'],[(p+1.8,390,760,1.5),(cl_p-.12,262,566,.62),(cl_p,260,562,.2),(cl_p+.12,262,566,.62),(cl_p+.7,360,760,1.6)],[(cl_p,235,553,.42)],p+1.8,p+4)
# ---------- cámara: (t, parada, x, y en px, distancia, inclinación, giro, ladeo)
def ojo(k,x,y,d,pi,ya):
    W,H=(14.4,9) if k in('compu','trio') else (3.9,8.44);o=V((x/100-W/2,H/2-y/100,0));v=M.Rotation(R(ya),3,'Z')@V((0,-math.sin(R(pi)),math.cos(R(pi))));return E[k]@(o+v*d),E[k]@o
K=[(0,'inicio',195,250,24,44,-24,-8),(.75,'inicio',195,215,13.6,42,-9,-2),(1.75,'inicio',195,220,12.6,42,-3,0),(2.35,'inicio',190,330,5.6,48,12,4),(3.55,'inicio',205,300,5.0,50,-14,-4),(3.95,'inicio',195,20,4.4,52,-4,0),
(4.7,'grupos',195,215,13.8,42,12,3),(5.6,'grupos',195,220,12.6,42,5,0),(6.2,'grupos',120,300,4.5,55,-16,-6),(7.0,'grupos',190,290,4.1,52,10,4),(7.5,'grupos',195,260,7.2,42,8,2),(8.0,'grupos',195,10,5,50,2,0),
(8.7,'buscar',195,215,13.8,42,-12,-3),(9.5,'buscar',195,215,12.6,42,-4,0),(10.0,'buscar',150,90,4.8,42,-14,-5),(10.95,'buscar',165,125,4.5,40,9,3),(11.3,'buscar',195,-30,4.4,50,2,0),
(11.9,'filtro',195,215,13.8,42,12,3),(12.9,'filtro',195,220,12.4,42,4,0),(13.45,'filtro',205,330,5.6,52,-14,-5),(14.1,'filtro',215,300,5.0,48,10,4),(14.65,'filtro',195,330,7.2,42,4,1),(15.0,'filtro',195,0,5,50,0,0),
(15.6,'producto',195,215,13.8,42,-12,-3),(16.7,'producto',195,225,12.4,42,-4,0),(17.2,'producto',180,540,5.2,52,14,5),(17.75,'producto',200,545,4.8,50,-6,-2),(18.2,'producto',195,300,12.6,42,-3,0),(19.35,'producto',195,300,11.8,42,2,0),
(20.4,'compu',720,330,27,14,-14,-2),(21.3,'compu',720,330,25.4,14,-5,0),(21.95,'compu',1120,430,11,22,16,4),(23.0,'compu',1090,430,10.2,20,-10,-3),(23.5,'compu',760,480,13,18,10,2),(24.15,'compu',720,-250,16,8,0,0),
(24.95,'trio',720,640,33,8,10,2),(26.0,'trio',720,640,31,8,-5,0),(26.45,'trio',720,-500,16,4,0,0),
(27.1,'fin',195,300,16.5,26,14,3),(29.1,'fin',195,300,14.8,26,-8,0)]
ts=np.array([k[0] for k in K]);Y=np.array([[*a,*b,k[7]] for k in K for a,b in [ojo(*k[1:7])]])
h=np.diff(ts)[:,None];d=np.diff(Y,axis=0)/h;m=np.zeros_like(Y);w1=2*h[1:]+h[:-1];w2=h[1:]+2*h[:-1]   # curva monótona: sin tirones ni rebotes
with np.errstate(all='ignore'):mm=(w1+w2)/(w1/d[:-1]+w2/d[1:])
m[1:-1]=np.where(d[:-1]*d[1:]>0,mm,0);m[0]=d[0]*1.6
def cam(t):
    i=int(np.clip(np.searchsorted(ts,t,'right')-1,0,len(ts)-2));H=ts[i+1]-ts[i];s=(t-ts[i])/H
    y=(2*s**3-3*s*s+1)*Y[i]+(s**3-2*s*s+s)*H*m[i]+(-2*s**3+3*s*s)*Y[i+1]+(s**3-s*s)*H*m[i+1];a,b=V(y[:3]),V(y[3:6])
    return a,b,(b-a).to_track_quat('-Z','Y')@Q((0,0,1),R(y[6]))
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);C.objects.link(co);S.camera=co;cd.sensor_fit='VERTICAL';cd.angle=R(60);cd.clip_end=400;co.rotation_mode='QUATERNION'
cd.dof.use_dof=True;cd.dof.aperture_fstop=.22;ant=None
for n in range(0,int(DUR*FPS)+2):
    a,b,q=cam((n-1)/FPS);q=q.copy()
    if ant and ant.dot(q)<0:q.negate()
    ant=q;co.location=a;co.rotation_quaternion=q;cd.dof.focus_distance=(b-a).length
    co.keyframe_insert('location',frame=n);co.keyframe_insert('rotation_quaternion',frame=n);cd.dof.keyframe_insert('focus_distance',frame=n)
# ---------- títulos: se plantan en el mundo frente a la cámara y ella les pasa por debajo
def titulo(chico,gran,t0,th,t1,giro,dist=11.5,ancho=5.7,arriba=3.55,tope=1.75):
    a,b,q=cam(th);Mx=M.Translation(a)@q.to_matrix().to_4x4()@M.Translation((0,arriba,-dist))@M.Rotation(R(giro),4,'Y')
    r=letra(gran,1,0,[LF],mide=True);tam=min(ancho/(r[1]-r[0]),tope);x=-tam*(r[0]+r[1])/2
    texto(gran,Mx@M.Translation((x,0,0)),tam,.11,[LF,LL],t0+.12,t1)
    s=.62;r=letra(chico,s,0,[SF],mide=True);o=letra(chico,s,.04,[SF,SLd]);o.matrix_world=Mx@M.Translation((x+tam*.06-r[0],tam*.86,0));clave(o,'scale',[(t0,(.6,)*3),(t0+.3,(1,)*3)],'BACK','EASE_OUT');visible(o,t0,t1)
titulo('Conoce tu nuevo','CATÁLOGO',.35,1.4,2.8,7);titulo('Elige tu','GRUPO',4.6,5.3,6.6,-7);titulo('Encuéntralo en','SEGUNDOS',8.6,9.2,10.5,7);titulo('Filtra por','CATEGORÍA',11.8,12.5,13.9,-7);titulo('Pregunta por','WHATSAPP',15.5,16.3,17.6,7)
titulo('También en tu','COMPU',20.2,20.9,22.4,-7,arriba=3.4);titulo('Se adapta a','TODO',24.8,25.5,26.6,6,arriba=3.7)
titulo('Muestra de diseño','Tu Tienda',27.0,28.4,None,0,ancho=5.4,arriba=3.9)
# mensaje de WhatsApp
a,b,q=cam(18.8);B=M.Translation(a)@q.to_matrix().to_4x4()@M.Translation((0,2.85,-9.6))@M.Rotation(R(-5),4,'Y');grupo=bpy.data.objects.new('g',None);C.objects.link(grupo);grupo.matrix_world=B
b0=prisma('globo',5.0,2.62,.42,[(-.3,0),(-.05,0),(0,.05)],[AZ,AZL]);b0.parent=grupo;hijos=[b0]
for i,s in enumerate(('¡Hola! Vi este producto','en su catálogo: Peluche','rosado – Stray Kids.','¿Está disponible y qué','precio tiene?')):
    o=letra(s,.37,.012,[LF,LF]);o.color=(1,1,1,1);o.parent=grupo;o.location=(-2.16,.78-i*.455,.02);hijos.append(o)
clave(grupo,'scale',[(17.75,(.02,)*3),(18.2,(1,)*3)],'BACK','EASE_OUT');clave(grupo,'location',[(17.75,E['producto']@V((0,-1.3,.5))),(18.2,B.translation)],'CUBIC','EASE_OUT');[visible(o,17.75,20) for o in hijos]
# botón final
a,b,q=cam(28.6);B=M.Translation(a)@q.to_matrix().to_4x4()@M.Translation((0,-4.55,-10))
o=prisma('pildora',4.5,.95,.47,[(-.35,0),(-.05,0),(0,.04)],[AZ,AZL]);o.matrix_world=B;clave(o,'scale',[(27.7,(.01,)*3),(28.1,(1,)*3)],'BACK','EASE_OUT');visible(o,27.7)
r=letra('¿Qué te parece?',.5,0,[LF],mide=True);texto('¿Qué te parece?',B@M.Translation((-(r[0]+r[1])/2,-.17,.03)),.5,.01,[LF,LF],27.95,None,False,.03)
# ---------- ambiente: horizonte que brilla, estrellas y luces
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;N=W.node_tree.nodes;L=W.node_tree.links;N.clear();tc=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');ra=N.new('ShaderNodeValToRGB');mr=N.new('ShaderNodeMapRange');bg=N.new('ShaderNodeBackground');ou=N.new('ShaderNodeOutputWorld')
mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=.5;L.new(tc.outputs['Generated'],se.inputs[0]);L.new(se.outputs[2],mr.inputs[0]);L.new(mr.outputs[0],ra.inputs[0]);L.new(ra.outputs[0],bg.inputs[0]);L.new(bg.outputs[0],ou.inputs[0])
e=ra.color_ramp.elements;e[0].position=0;e[0].color=(.0015,.0016,.003,1);e[1].position=1;e[1].color=(.002,.0025,.005,1)
for po,c in ((.3,(.002,.002,.004)),(.42,(.012,.008,.006)),(.475,(.02,.05,.3)),(.5,(.03,.14,1)),(.53,(.008,.035,.24)),(.62,(.002,.004,.014))):x=e.new(po);x.color=(*c,1)
rg=np.random.default_rng(4);v=[];fa=[]
for _ in range(2600):
    c=V((rg.uniform(-45,45),rg.uniform(-20,380),rg.uniform(-14,34)));s=rg.uniform(.012,.045)
    if abs(c.x)<3.4 and c.z<9:continue
    k=len(v);v+=[c+V(z)*s for z in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1))];fa+=[tuple(k+i for i in t) for t in ((0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5))]
malla('polvo',v,fa,[fisico('polvo',(.6,.72,1),1,0,.9)])
for rot,en,c in (((50,0,35),2.2,(.75,.85,1)),((65,0,-50),1.0,(1,.75,.4))):
    l=bpy.data.lights.new('l','SUN');l.energy=en;l.color=c;l.angle=.2;o=bpy.data.objects.new('l',l);o.rotation_euler=[R(x) for x in rot];C.objects.link(o)
# ---------- render
S.render.engine='BLENDER_EEVEE_NEXT';S.eevee.taa_render_samples=20;S.eevee.use_raytracing=False;S.render.use_motion_blur=True;S.render.motion_blur_shutter=.55;S.view_settings.view_transform='Standard'
S.render.resolution_x,S.render.resolution_y=1080,1920;S.render.fps=FPS;S.frame_start=1;S.frame_end=int(DUR*FPS);S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=94
if A[0]=='prueba':S.render.resolution_percentage=40;fs=[int(fr(float(x))) for x in A[1:]];sal='prueba'
else:fs=range(1+int(A[1]),S.frame_end+1,int(A[2]));sal='cuadros'
os.makedirs(os.path.join(D,sal),exist_ok=True)
for n in fs:
    ru=os.path.join(D,sal,'%04d.jpg'%n)
    if sal=='cuadros' and os.path.exists(ru):continue
    S.frame_set(n);S.render.filepath=ru;bpy.ops.render.render(write_still=True)
print('LISTO')
