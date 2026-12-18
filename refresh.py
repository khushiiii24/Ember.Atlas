"""Refresh public shelter facts. Keep the previous snapshot on errors."""
import json, html, re, urllib.request
from pathlib import Path

base = 'https://delhishelterboard.in/occupancy-report/'
def get(path):
    with urllib.request.urlopen(base+path, timeout=35) as res:
        return res.read().decode('utf8', 'replace')
def clean(raw):
    return ' '.join(html.unescape(re.sub('<[^>]*>', ' ',raw)).split())
def rows(raw):
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',raw,re.I|re.S):
        yield [clean(x) for x in re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.I|re.S)]
def num(x):
    return int(x) if x.isdigit() else None

def refresh():
    directory=get('index-ag2.php')
    records={}
    for row in rows(directory):
        if len(row)>=12 and row[0].isdigit() and row[1].isdigit() and num(row[5])!=None:
            key=str(int(row[1]))
            if num(row[5]) and row[4]!='Summer Shelters':
                records[key]=dict(code=key,district=row[2],name=row[3],capacity=num(row[5]),revised=num(row[6]),kind=row[4])
    print(len(records),list(records.values())[:1])
    occupancy=get('')
    dates=re.findall(r'\d\d/\d\d/\d{4}',occupancy)
    print(dates[:7])
    occupancy=re.sub(r'<table\b(?:(?!<table\b).)*?</table>', '',occupancy,flags=re.S|re.I)
    for row in rows(occupancy):
        if len(row)>=18 and row[0].isdigit() and row[1].isdigit():
            key=str(int(row[1]))
            if key in records:
                records[key]['night']=num(row[17])
    print('Matched',sum(r.get('night')!=None for r in records.values()))
    stamp=re.search(r'Report Last Updated on (.{1,55}?[ap]m)',clean(directory),re.I)
    if sum(r.get('night') is not None for r in records.values())<100 or len(records)<100 or len(dates)<7 or not stamp: raise ValueError('Unexpected DUSIB report format')
    output=Path('shelters.json')
    temp=output.with_suffix('.tmp')
    temp.write_text(json.dumps(dict(date=stamp[1],nightDate=dates[6],records=list(records.values()))))
    temp.replace(output)
if __name__=='__main__':refresh()
