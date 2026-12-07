import json
rows = json.load(open('programmes.json'))
lines = ['export interface Programme { cluster: number; clusterName: string; name: string; institution: string; code: string; }', '', 'export const PROGRAMMES: Programme[] = [']
for r in rows:
    prog = str(r['programme']).replace('"', '\\"')
    inst = str(r['institution']).replace('"', '\\"')
    cn = str(r['clusterName']).replace('"', '\\"')
    lines.append(f'  {{ cluster: {r["cluster"]}, clusterName: "{cn}", name: "{prog}", institution: "{inst}", code: "{r["code"]}" }},')
lines.append('];')
open('client/src/lib/programmes.ts', 'w', encoding='utf-8').write('\n'.join(lines))
print('written', len(rows), 'programmes')
