"""Bake the city centre game world. Usage: python3 tools/liverpool.py map.json
The input is an OSM map API JSON extract, bbox -2.974,53.3974,-2.954,53.4122.
The origin stays fixed even when the world expands.
"""
import json, sys, math
from pathlib import Path
from fetch_campus import Proj, bake

# Playable side of the street, following the bounds of the university blocks and
# their connecting pavements. Non-campus streets continue beyond the edge.
edge = [
 (-235,-226),(-209,-266),(-213,-330),(-177,-367),(-43,-436),(225,-473),
 (266,-377),(339,-340),(368,-211),(376,-129),(469,-99),(501,17),(497,114),
 (420,144),(417,279),(375,307),(367,366),(413,376),(391,637),
 (348,650),(233,644),(37,632),(-17,626),(-38,668),(-67,661),(-87,727),(-181,697),
 (-157,606),(-132,562),(-25,593),(-11,460),(-9,388),(-118,390),(-164,348),
 (-228,318),(-224,243),(-171,241),(-165,176),(-209,156),(-201,68),
 (-199,11),(-208,-40)]
def inside(x,z):
    c=False
    for (u,v),(s,t) in zip(edge,edge[1:]+edge[:1]):
        if (v>z)!=(t>z) and x<(s-u)*(z-v)/(t-v)+u: c=not c
    return c
def near(x,z):
    if not -386<x<645 or not -620<z<871: return False
    return any(inside(x+dx,z+dz) for dx,dz in ((0,0),(123,0),(-123,0),(0,-123),(0,123),(88,88),(-88,88),(88,-88),(-88,-88)))
def center(r):
    return tuple((min(v)+max(v))/2 for v in (r[::2],r[1::2]))
def prepare(raw):
    lat,lon=53.4064862,-2.96705525
    proj=Proj(lat,lon)
    nodes={n['id']:proj(n['lat'],n['lon']) for n in raw['elements'] if n['type']=='node'}
    m=bake(raw,proj,[lat-.0092,lon-.0133,lat+.0092,lon+.0133],'liverpool',10,lambda *args:None)
    m['credits']=m['credits'][:1]
    m['edge']=edge
    # The visible map has an apron of backdrop buildings, always beyond the playable edge.
    m['terrain']=dict(x0=-426,z0=-660,nx=2,nz=2,dx=1126,dz=1570,h=[0]*4)
    m['bbox']=[*proj.inv(-426,910),*proj.inv(700,-660)]
    labels={'w42737358':'Energy Centre','w86127522':'Abercromby Square','w86127526':'Bedford Street South',
        'w218755379':'Surface Science','w214460338':'Cambridge Street','w264210372':'Veterinary Teaching Suite',
        'w1037383969':'Digital Innovation Facility','w193386910':'Melville Grove'}
    keep=[]
    for b in m['buildings']:
        x,z=center(b['rings'][0])
        if not near(x,z): continue
        if not inside(x,z): b['backdrop']=True
        if b['id'] in labels:b['name']=labels[b['id']]
        if b['id']=='w86127525':b.update(h=47,lv=12)
        if b['id']=='w42729055':b.update(h=30,lv=7)
        if b.get('name')=='Crown Place': b.update(h=26,lv=8)
        keep.append(b)
    m['buildings']=keep
    areas=[]
    for a in m['areas']:
        r=a['rings'][0]
        if a['k']=='campus' or not near(*center(r)):continue
        if not a in areas:areas.append(a)
    m['areas']=areas
    names={}
    for obj in raw['elements']:
        t=obj.get('tags',{})
        if obj['type']=='way' and 'highway' in t and obj['nodes']:
            a=nodes[obj['nodes'][0]]
            if t.get('name'): b=nodes[obj['nodes'][-1]]
            if t.get('name'): names[tuple(round(v,1) for v in (*a,*b))]=t['name']
    paths=[]
    for p in m['paths']:
        pts=list(zip(p['p'][::2],p['p'][1::2]))
        if not any(near(*pt) for pt in pts): continue
        key=pts[0]+pts[-1]
        if key in names:p['name']=names[key]
        paths.append(p)
    m['paths']=paths
    m['trees']=[n for x,z in zip(m['trees'][::2],m['trees'][1::2]) if near(x,z) for n in (x,z)]
    return m

if __name__=='__main__':
    m=prepare(json.loads(Path(sys.argv[1]).read_text()))
    print(len(m['buildings']),'buildings,',sum(not b.get('backdrop') for b in m['buildings']),'in bounds,',len(m['paths']),'paths,',len(m['trees'])//2,'trees')
    (Path(__file__).resolve().parents[1]/'data'/'liverpool.json').write_text(json.dumps(m,separators=(',',':')))
