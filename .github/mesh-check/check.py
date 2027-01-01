"""Which black lines on mtd.2203.fyi/map really carried traffic this past week?

Reads Colorado Mesh's public map, and writes mesh-check.json for the page.
A repeater announces itself every 47 hours unless its owner changes that, and
some lines carry little else. A week leaves room for three announcements.

If the map can't be read, or has gone quiet itself, nothing is written. The
page then keeps its last good lines, with their real date.
"""
import json, sys, time, urllib.error, urllib.request

API = 'https://map.meshcore.coloradomesh.org/api/v1'
DAYS = 7

# dot number in corridor-map.js: the repeaters that stand behind that dot
DOTS = {
    15: [  # kNET
        ('ba96375a-6e71-45ce-9525-f0fe83be9483', '8622031cdef3f9a616720bdf26596403d9088a8eebeef72b652bd7882fbe23eb'),
    ],
    16: [  # Sheep Mountain
        ('c378f641-27cf-4178-8d9f-716c00d61f57', '33ff5179b3457bedf33563d6615bc8ac43ba7782829f64c20b4af73967f42024'),
    ],
    17: [  # Williams Peak
        ('325f11d9-7d57-4a15-9b88-2bc82c0e6920', '9556bb958bffcfda88127c92e5fe7a0ff29f024b9d50dfba024e0bd548025047'),
    ],
    18: [  # Ptarmigan Peak
        ('e5cdab35-7db8-40db-8a46-c196f06d603e', '928637b33bbe41bfc3bf0ea1b77dcd953d3c4a93a3dec554faa003bf4e331bb4'),
    ],
    19: [  # Silverthorne
        ('6db9ac2c-2227-421c-b57d-9ccd71b836ab', '18f255587741361a23b263c6364e58685f1d5bb9f430b8d0eda7e4f42c8f400e'),
        ('1221de95-180f-4f8f-8701-fc17aedf740e', '474933db4a1c5a20644df5b73e9edaa2754075400c57abc11d9bb7c7d9932530'),
        ('e7430451-4b28-4a0d-bdde-d21907a5d0af', 'e396ec015497ae0fd77263df5b6ae2bebeb6142ec5c1fc0ddd0809145a292d1e'),
        ('5874391a-adcc-43c3-b488-13ca0cb3d0c1', 'f2cbe1618408242adbb93149c227b63638388ce7d4923ed7992069a94a23aa18'),
        ('9552c26f-1dcd-404b-a255-feff14fd36bb', '1219a21825431756625ee6c7c6f85a8d2d0db780d03d96609ca75a3af3a3d82c'),
        ('5fc85b49-f3ae-40b9-903c-cbf5843556f3', '03822fde3cebe512171c717b57b8a64967d99c34fe767ca181302821f5d9a603'),
        ('1cee97f4-8c5b-42fd-aab1-c87dd96523c1', '7f353bf76665ef917f152bc62c64673df0b9f401596c2c31a3c112e02935428e'),
        ('1d2bae12-99a8-430c-a4a6-49cc92615363', 'a52eea53582d093e533e7dec19028603de7c1f39eeab7ab21dc7027b8649b13e'),
        ('b6a8d8f7-b2e3-4ad4-8782-0397030f0612', '3a279ff60283dda19bc8652f744c8bb662eeec3fc60ea7a9035ff3d7084c64b2'),
        ('cca0202f-934f-4d54-ba50-016363bbca7c', '111194ee5d8fd0e3de6c32219be1ea104462869e05d06052ee5421d87f713f9d'),
    ],
    20: [  # Dillon
        ('2724f9b5-9553-4a1d-9020-15e5d2c1d536', 'a460bec0947c70900d9046bb5bb5cee73e18cd8b49bff028a3b3fd8ffa70d4f3'),
        ('2efea96b-6c4d-4a1a-afad-91187a34577e', '88821b327fc8eac801b2ccb447db14458524f9586102f4a44ac60797e9f2d4d9'),
        ('f47a89ee-0bf1-4143-a9eb-8ba288ded45e', 'a1596af74636cbd5f2d98ccd4474e678fd8690eaa44c62dc888ac052418301b5'),
    ],
    21: [  # Frisco
        ('8e7f7e5d-4c94-4351-9d7a-26a8927330ed', '266e16b191e3a4758ad74c19a0a2e723624ea847d05ef98978aed167a45e79d7'),
    ],
    22: [  # Breckenridge
        ('73cdc9d7-7e7b-4f6e-8a83-c31109fc2ab9', '614320ac379a89f2c199f588bd4b05f40504de0d1687b898331cd65696c29a78'),
        ('8b1c4e3f-0112-4f7e-ba41-c3ee6559a329', '633804de4b68e9960476ac2ba89f178692998d90ad877608d27f083f3ad9fba4'),
        ('9826c1b9-c857-4c71-97b2-e79366ce17bb', 'a5abf6ae6a422adc3237bb965614742f081d67700e58af12abbf577adf7ea2e9'),
    ],
    23: [  # Baldy
        ('14796d8f-ca63-43a8-bbd9-0d35451f75ed', 'd4d41b60beb5a976db002e72d0f4ee927e62c115149fb73a6150cfb75d99f778'),
        ('47e89c93-8eee-418f-a5c3-432335b0bf55', 'c2822200f6ef2ae98b92eeabfc7d6b29e25dbcf240bf2d5d0f58a96d97795570'),
    ],
}

# the only lines the page may draw. Anything else needs a person to look first
PAIRS = [[15, 16], [15, 17], [16, 17], [16, 19], [16, 20], [16, 22], [16, 23], [17, 18], [17, 19], [17, 20], [17, 21], [17, 23], [18, 19], [18, 20], [18, 21], [18, 22], [18, 23], [19, 20], [19, 21], [19, 22], [19, 23], [20, 21], [20, 22], [20, 23], [21, 22], [21, 23], [22, 23]]


def read(path):
    for wait in (5, 20, 60, None):
        try:
            req = urllib.request.Request(API + path, headers={'User-Agent': 'mtd.2203.fyi daily line check'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return []   # that repeater is no longer on the map
            if wait is None:
                raise
        except (OSError, ValueError):
            if wait is None:
                raise
        time.sleep(wait)


def check(now):
    dot = {key: d for d, reps in DOTS.items() for _, key in reps}
    last = {}
    for d, reps in DOTS.items():
        for node, _ in reps:
            for n in read('/nodes/%s/neighbors' % node):
                other = dot.get(n['publicKey'])
                if other is not None and other != d:
                    pair = tuple(sorted((d, other)))
                    last[pair] = max(last.get(pair, 0), n['lastSeen'] / 1000)
            time.sleep(.3)
    if not last or now - max(last.values()) > 86400:
        sys.exit('The map has heard nothing for a day. Keeping the last good check.')
    return [p for p in PAIRS if now - last.get(tuple(p), 0) <= DAYS * 86400], last


if __name__ == '__main__':
    now = time.time()
    on, last = check(now)
    for p in PAIRS:
        t = last.get(tuple(p))
        print(p, 'on ' if p in on else 'OFF', '%.1f hours ago' % ((now - t) / 3600) if t else 'no record')
    with open(sys.argv[1], 'w') as f:
        json.dump({'checked': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(now)), 'on': on}, f)
        f.write('\n')
