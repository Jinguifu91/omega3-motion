# assets

Put a transparent PNG cut-out of the product bottle at `assets/bottle.png`.

`piece.html` loads that file and draws it in the hook and the payoff. When the file is absent, the animation uses the code-drawn fallback bottle (navy label reading MAG / OMEGA-3 / 95%).

`assets/bottle.png` and `assets/*.jpg` are listed in `.gitignore`. Keep product photos and cut-outs on your machine.

To cut a bottle out of a white-background photo:

```bash
python3 make_bottle.py SRC.jpg X Y W H
```

`X Y W H` is the crop box around the bottle, in source pixels. The script writes `assets/bottle.png`. It needs Python 3, Pillow, and NumPy.
