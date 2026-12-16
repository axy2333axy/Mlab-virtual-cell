"""Rebuild the four browser activities. Input file names and sources are in README.md.
No network, no individual records in the output. Needs numpy, scipy and pandas.
"""
from pathlib import Path
import sys, io, zlib, json, zipfile, hashlib
from xml.etree import ElementTree as ET
import numpy as np
import pandas as pd
from scipy.io import mmread

base = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1]/'src'/'atlas.js'


def csv(name, crc, member):
    if (base/name).exists():
        raw = (base/name).read_bytes()
    else:
        with zipfile.ZipFile(base/'comboFM_data.zip') as z:
            raw = z.read('comboFM_data/'+member)
    assert zlib.crc32(raw) == crc
    d = pd.read_csv(io.BytesIO(raw))
    d.columns = ['a','b','x','y','line'] + (['value'] if len(d.columns)==6 else ['fold','value','pred'])
    for c in ['x','y']:
        d[c] = d[c].str.strip()
    return d


def drugs():
    table = csv('mono.csv',3503883268,'NCI-ALMANAC_subset_555300.csv')
    pred = csv('comboPred.csv',2787834509,'source_data_figures/Fig2_FigS1/comboFM-5_new_drug_combinations.csv')
    s = table[(table.a==0) ^ (table.b==0)].copy()
    s['name'] = s.x.where(s.b==0,s.y)
    s['dose'] = s.a+s.b
    # One fixed level per agent. Repeated controls in different pair tables are not independent.
    levels = {g:float(sorted(v.unique())[v.nunique()//2]) for g,v in s.groupby('name').dose}
    m = s[s.dose==s.name.map(levels)].pivot_table(index='line',columns='name',values='value',aggfunc='median')
    assert m.shape == (60,50) and np.isfinite(m.values).all()
    rows = {'lines':list(m.index), 'agents':list(m.columns), 'dose':[levels[g] for g in m.columns],
            'growth':m.values.round(4).tolist()}
    combos=[]
    for x,y in [('Bortezomib','Gefitinib'),('Cabazitaxel','Crizotinib'),('Oxaliplatin','Chlorambucil'),
                ('Bortezomib','Dacarbazine'),('Bortezomib','Lomustine')]:
        raw = table[(table.x==x)&(table.y==y)]
        q = pred[((pred.x==x)&(pred.y==y))|((pred.x==y)&(pred.y==x))].copy()
        # Training included two orders for the same pair; never count them twice.
        rev=q.x==y
        q.loc[rev,['a','b']]=q.loc[rev,['b','a']].values
        assert q.fold.nunique()==1 and len(q)==1080 and len(raw)==900
        grp=q.groupby(['line','a','b'])
        assert (grp.size()==2).all() and (grp.value.nunique()==1).all()
        A,B=sorted(set(q.a)),sorted(set(q.b))
        assert len(A)==len(B)==3
        idx=pd.MultiIndex.from_product([m.index,A,B],names=['line','a','b'])
        p=grp.pred.mean().reindex(idx).values.reshape(60,9)
        vals=raw.set_index(['line','a','b']).value
        v=vals.reindex(idx).values.reshape(60,9)
        assert np.allclose(v,grp.value.first().reindex(idx).values.reshape(60,9))
        singleA=vals.reindex(pd.MultiIndex.from_product([m.index,A,[0.]])).values.reshape(60,3)
        singleB=vals.reindex(pd.MultiIndex.from_product([m.index,[0.],B])).values.reshape(60,3)
        combos.append(dict(x=x,y=y,a=A,b=B,fold=int(q.fold.iloc[0]),p=p.round(4).tolist(),v=v.round(4).tolist(),
                           sa=singleA.round(4).tolist(),sb=singleB.round(4).tolist()))
    return rows,combos


def immune():
    labels = pd.read_csv(base/'kg_meta.tsv.gz',sep='\t',index_col=0)
    genes = pd.read_csv(base/'kg_genes.tsv.gz',sep='\t',header=None)[1]
    names=['CD4 T cells','CD8 T cells','NK cells','B cells','CD14+ Monocytes','FCGR3A+ Monocytes']
    panels='ISG15 IFIT1 IFIT2 IFIT3 IFITM1 IFITM2 IFITM3 MX1 MX2 OAS1 OAS2 OAS3 OASL IRF1 IRF7 STAT1 STAT2 IFI6 IFI27 IFI35 IFI44 IFI44L IFIH1 BST2 RSAD2 XAF1 LY6E USP18 GBP1 GBP2 CXCL9 CXCL10 CXCL11 CCL2 CCL3 CCL4 IFIT5 EIF2AK2 IL1B IL6 IL7R CD14 CD3D NKG7 LYZ CD74 GBP4 B2M GAPDH ACTB'.split()
    assert len(panels)==50 and all((genes==g).sum()==1 for g in panels)
    idx=[np.where(genes==g)[0][0] for g in panels]
    pairs=[]
    counts=[]
    for tag,cond,num in [('8','ctrl','1'),('9','stim','2')]:
        dat=mmread(str(base/f'k{tag}2.{num}.mtx.gz'),spmatrix=True).tocsc()
        bc=pd.read_csv(base/f'k{tag}barcodes.tsv.gz',sep='\t',header=None)[0]
        meta=labels[labels.stim==cond]
        control=set(labels[labels.stim=='ctrl'].index)
        if cond=='stim':
            bc=bc.map(lambda s: s+'1' if s in control else s)
        assert dat.shape==(len(genes),len(meta)) and (bc.values==meta.index).all()
        means=[]; totals=[]
        for cell in names:
            a=meta[(meta.cell==cell)&(meta.multiplets=='singlet')]
            donors=[]
            for _,sub in a.groupby('ind',sort=True):
                assert len(sub)>=15
                total=dat[:,meta.index.get_indexer(sub.index)].sum(axis=1).A1
                donors.append(np.log2(1+10000*total/total.sum()))
            assert len(donors)==8
            means.append(np.mean(donors,axis=0))
            totals.append(len(a))
        pairs.append(np.stack(means)); counts.append(totals)
    # Choose features from control cells only. No stimulated reading affects the distances.
    baseline,treated=pairs
    j=np.argsort(-np.var(baseline,axis=0),kind='stable')[:150]
    return dict(names=names,counts=counts,genes=panels,markers=genes.iloc[j].tolist(),
                features=baseline[:,j].round(6).tolist(),start=baseline[:,idx].round(6).tolist(),
                delta=(treated-baseline)[:,idx].round(6).tolist())


def fish():
    raw=(base/'co6.xlsx').read_bytes()
    assert hashlib.sha256(raw).hexdigest()=='72952b6d89f0a117941945390402e0144648c29b6d5e43e615af189bfdc8cff5'
    with zipfile.ZipFile(io.BytesIO(raw)) as book:
        sheet=ET.fromstring(book.read('xl/worksheets/sheet2.xml'))
        cells={c.attrib['r']:c.findtext('{*}v') for c in sheet.iter() if c.tag.endswith('}c')}
    # Early notochord, notochord, prechordal plate. Fractions of all annotated cells.
    return [[[float(cells[col+str(i)]) for col in ['E','F']] for i in indices]
            for indices in [[9,12,11],[30,29,27],[39,41,45]]]


if __name__=='__main__':
    s,c=drugs()
    data={'screen':s,'combo':c,'immune':immune(),'fish':fish()}
    out.write_text('// Derived from public data only. See README.md and tools/prepare_atlas.py.\nconst atlasData = '+
                   json.dumps(data,allow_nan=False,separators=(',',':'))+';\n',encoding='utf-8',newline='\n')
    print(out.name,out.stat().st_size,data['immune']['counts'])
