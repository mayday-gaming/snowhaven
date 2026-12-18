/*
 * Snowhaven — generatore offline di musica lofi originale.
 *
 * Sintetizza brani completi (pianoforte a feltro / Rhodes, basso caldo,
 * batteria morbida "boom-bap", pad, vinile, wow & flutter, riverbero)
 * e scrive un WAV stereo 16 bit. Ogni brano è descritto da una tabella
 * di accordi e da una struttura in sezioni; melodie e groove sono generati
 * da motivi con un seed fisso, quindi il risultato è riproducibile.
 *
 *   gcc -O3 -march=native -ffast-math -o lofi lofi.c -lm
 *   ./lofi <indice_brano> out.wav
 */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SR 44100
#define PI 3.14159265358979f
#define MAXV 6

/* ---------- rng ---------- */
static uint64_t rs = 88172645463325252ull;
static inline uint64_t xr(void) { rs ^= rs << 13; rs ^= rs >> 7; rs ^= rs << 17; return rs; }
static inline float rnd(void) { return (xr() >> 11) * (1.0f / 9007199254740992.0f); }
static inline float rnds(void) { return rnd() * 2.f - 1.f; }

static float mtof(float m) { return 440.f * powf(2.f, (m - 69.f) / 12.f); }

/* ---------- buses ---------- */
static long N;
static float *pianoL, *pianoR, *bassB, *drumL, *drumR, *padL, *padR, *sendL, *sendR, *duck;

static void addst(float *Lb, float *Rb, long i, float v, float pan) {
  if (i < 0 || i >= N) return;
  Lb[i] += v * (1.f - pan) * 0.5f * 1.4142f;
  Rb[i] += v * (1.f + pan) * 0.5f * 1.4142f;
}

/* ---------- strumenti ---------- */
/* Pianoforte a feltro: sintesi additiva con inarmonicità, due corde
 * leggermente scordate, decadimenti per parziale e smorzatore. */
static void piano(double t0, float m, float vel, float dur, float pan, float send) {
  long s0 = (long)(t0 * SR);
  float f = mtof(m);
  float base = 7.5f * powf(2.f, -(m - 48.f) / 20.f);
  if (base > 14.f) base = 14.f;
  float B = 0.00035f;
  int np = 14;
  float relT = 0.32f;
  long len = (long)((dur + relT + 0.05f) * SR);
  float bright = 1.25f - 0.55f * vel;
  float amp = 0.11f * vel;
  for (int k = 1; k <= np; k++) {
    float fk = f * k * sqrtf(1.f + B * k * k);
    if (fk > 9000.f) break;
    float ak = amp / powf((float)k, 1.15f + bright);
    if (k == 2) ak *= 1.25f;
    float t60 = base / (1.f + 0.45f * (k - 1));
    for (int s = 0; s < 2; s++) {
      float det = (s ? 1.0006f : 0.9995f);
      float w = 2 * PI * fk * det / SR;
      float c = cosf(w), sn = sinf(w);
      float x = 0, y = 1; /* oscillatore a rotazione */
      float dk = expf(-6.9f / (t60 * SR));
      float e = 1.f;
      float a = ak * 0.5f;
      for (long i = 0; i < len; i++) {
        long idx = s0 + i;
        float tt = (float)i / SR;
        float att = tt < 0.004f ? tt / 0.004f : 1.f;
        float rel = tt > dur ? expf(-(tt - dur) * 14.f) : 1.f;
        float v = y * a * e * att * rel;
        float nx = x * c - y * sn;
        y = x * sn + y * c;
        x = nx;
        e *= dk;
        if (idx >= 0 && idx < N) {
          float p = pan + (s ? 0.06f : -0.06f);
          pianoL[idx] += v * (1.f - p) * 0.7071f;
          pianoR[idx] += v * (1.f + p) * 0.7071f;
          sendL[idx] += v * send * 0.7f;
          sendR[idx] += v * send * 0.7f;
        }
        if (e * a < 1e-6f && tt > 0.1f) break;
      }
    }
  }
  /* tonfo del martelletto in feltro */
  float lp = 0;
  for (long i = 0; i < (long)(0.03f * SR); i++) {
    float tt = (float)i / SR;
    lp += (rnds() - lp) * 0.08f;
    float v = lp * 0.05f * vel * expf(-tt * 120.f);
    addst(pianoL, pianoR, s0 + i, v, pan);
  }
}

/* Rhodes: FM a due operatori con campanella della lamella. */
static void rhodes(double t0, float m, float vel, float dur, float pan, float send) {
  long s0 = (long)(t0 * SR);
  float f = mtof(m);
  long len = (long)((dur + 0.6f) * SR);
  float pc = 0, pm = 0, pb = 0;
  float amp = 0.13f * vel;
  float trem = rnd() * 6.28f;
  for (long i = 0; i < len; i++) {
    float tt = (float)i / SR;
    float env = expf(-tt * (0.9f + (m - 50) * 0.02f));
    float att = tt < 0.003f ? tt / 0.003f : 1.f;
    float rel = tt > dur ? expf(-(tt - dur) * 9.f) : 1.f;
    float idxm = (0.9f + 1.6f * vel) * expf(-tt * 3.5f) + 0.25f;
    pm += 2 * PI * f / SR;
    pc += 2 * PI * f / SR;
    pb += 2 * PI * f * 14.f / SR;
    float mod = sinf(pm) * idxm;
    float v = sinf(pc + mod) * env + sinf(pb) * 0.08f * vel * expf(-tt * 25.f);
    float tr = 1.f + 0.12f * sinf(2 * PI * 4.2f * tt + trem);
    v *= amp * att * rel;
    long idx = s0 + i;
    if (idx >= 0 && idx < N) {
      float p = pan * tr;
      pianoL[idx] += v * (1.f - p) * 0.7071f * tr;
      pianoR[idx] += v * (1.f + p) * 0.7071f * (2.f - tr);
      sendL[idx] += v * send * 0.6f;
      sendR[idx] += v * send * 0.6f;
    }
    if (tt > dur + 0.55f) break;
  }
}

static void bass(double t0, float m, float vel, float dur) {
  long s0 = (long)(t0 * SR);
  float f = mtof(m);
  long len = (long)((dur + 0.15f) * SR);
  float ph = 0, lp = 0;
  for (long i = 0; i < len; i++) {
    float tt = (float)i / SR;
    float att = tt < 0.012f ? tt / 0.012f : 1.f;
    float dec = 0.62f + 0.38f * expf(-tt * 5.f);
    float rel = tt > dur ? expf(-(tt - dur) * 25.f) : 1.f;
    ph += 2 * PI * f / SR;
    float v = sinf(ph) + 0.22f * sinf(2 * ph) * expf(-tt * 3) + 0.08f * sinf(3 * ph) * expf(-tt * 6);
    v = tanhf(v * 1.3f) / 1.1f;
    lp += (v - lp) * 0.25f;
    float o = lp * 0.27f * vel * att * dec * rel;
    long idx = s0 + i;
    if (idx >= 0 && idx < N) bassB[idx] += o;
  }
}

static void kick(double t0, float vel) {
  long s0 = (long)(t0 * SR);
  float ph = 0;
  for (long i = 0; i < (long)(0.45f * SR); i++) {
    float tt = (float)i / SR;
    float f = 46.f + 80.f * expf(-tt * 32.f);
    ph += 2 * PI * f / SR;
    float v = sinf(ph) * expf(-tt * 6.5f) * (tt < 0.002f ? tt / 0.002f : 1.f);
    v = tanhf(v * 1.6f) * 0.36f * vel;
    addst(drumL, drumR, s0 + i, v, 0);
  }
  /* sidechain */
  for (long i = 0; i < (long)(0.5f * SR); i++) {
    long idx = s0 + i;
    if (idx < 0 || idx >= N) continue;
    float d = 0.3f * vel * expf(-(float)i / SR * 7.f);
    if (d > duck[idx]) duck[idx] = d;
  }
}

static void snare(double t0, float vel, float pan) {
  long s0 = (long)(t0 * SR);
  float bp1 = 0, bp2 = 0, ph = 0;
  float fc = 1600.f, q = 0.9f;
  float g = tanf(PI * fc / SR), k = 1.f / q;
  float a1 = 1.f / (1.f + g * (g + k)), a2 = g * a1, a3 = g * a2;
  float ic1 = 0, ic2 = 0;
  (void)bp1; (void)bp2;
  for (long i = 0; i < (long)(0.35f * SR); i++) {
    float tt = (float)i / SR;
    float n = rnds();
    float v3 = n - ic2;
    float v1 = a1 * ic1 + a2 * v3;
    float v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1;
    ic2 = 2 * v2 - ic2;
    ph += 2 * PI * 185.f / SR;
    float v = v1 * 0.55f * expf(-tt * 15.f) + sinf(ph) * 0.35f * expf(-tt * 28.f);
    v *= 0.32f * vel;
    addst(drumL, drumR, s0 + i, v, pan);
    long idx = s0 + i;
    if (idx < N) { sendL[idx] += v * 0.35f; sendR[idx] += v * 0.35f; }
  }
}

static void hat(double t0, float vel, float open, float pan) {
  long s0 = (long)(t0 * SR);
  float hp = 0, prev = 0, lp = 0;
  float decay = open > 0 ? 11.f : 55.f;
  for (long i = 0; i < (long)((open > 0 ? 0.4f : 0.09f) * SR); i++) {
    float tt = (float)i / SR;
    float n = rnds();
    hp = 0.86f * (hp + n - prev);
    prev = n;
    lp += (hp - lp) * 0.55f;
    float v = lp * expf(-tt * decay) * 0.085f * vel;
    addst(drumL, drumR, s0 + i, v, pan);
  }
}

static void shaker(double t0, float vel) {
  long s0 = (long)(t0 * SR);
  float hp = 0, prev = 0;
  for (long i = 0; i < (long)(0.08f * SR); i++) {
    float tt = (float)i / SR;
    float n = rnds();
    hp = 0.7f * (hp + n - prev);
    prev = n;
    float env = sinf(PI * fminf(tt / 0.08f, 1.f));
    addst(drumL, drumR, s0 + i, hp * env * 0.03f * vel, 0.3f);
  }
}

/* Pad: saw additivo limitato in banda, tre voci scordate, attacco lento. */
static void pad(double t0, float m, float vel, float dur) {
  long s0 = (long)(t0 * SR);
  float f = mtof(m);
  float atk = 1.6f, relT = 2.2f;
  long len = (long)((dur + relT) * SR);
  float dets[3] = {0.996f, 1.f, 1.0042f};
  float pans[3] = {-0.6f, 0.f, 0.6f};
  for (int v = 0; v < 3; v++) {
    float ph[10] = {0};
    for (int k = 0; k < 10; k++) ph[k] = rnd() * 6.28f;
    for (long i = 0; i < len; i++) {
      float tt = (float)i / SR;
      float env = fminf(tt / atk, 1.f) * (tt > dur ? expf(-(tt - dur) * 2.2f) : 1.f);
      float s = 0;
      for (int k = 1; k <= 10; k++) {
        float fk = f * dets[v] * k;
        if (fk > 3200.f) break;
        ph[k - 1] += 2 * PI * fk / SR;
        s += sinf(ph[k - 1]) / (k * k * 0.6f + 0.4f);
      }
      s *= 0.012f * vel * env;
      long idx = s0 + i;
      if (idx >= 0 && idx < N) {
        padL[idx] += s * (1 - pans[v]) * 0.7f;
        padR[idx] += s * (1 + pans[v]) * 0.7f;
        sendL[idx] += s * 0.5f;
        sendR[idx] += s * 0.5f;
      }
    }
  }
}

/* ---------- Freeverb ---------- */
typedef struct { float *buf; int n, i; float fs; } Comb;
typedef struct { float *buf; int n, i; } Allp;
static float comb_p(Comb *c, float x, float fb, float damp) {
  float o = c->buf[c->i];
  c->fs = o * (1 - damp) + c->fs * damp;
  c->buf[c->i] = x + c->fs * fb;
  if (++c->i >= c->n) c->i = 0;
  return o;
}
static float allp_p(Allp *a, float x) {
  float b = a->buf[a->i];
  float o = -x + b;
  a->buf[a->i] = x + b * 0.5f;
  if (++a->i >= a->n) a->i = 0;
  return o;
}
static void reverb(float *inL, float *inR, float *outL, float *outR, float room, float damp, float wet) {
  int cl[8] = {1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617};
  int al[4] = {556, 441, 341, 225};
  Comb c[2][8];
  Allp a[2][4];
  for (int ch = 0; ch < 2; ch++) {
    for (int k = 0; k < 8; k++) { c[ch][k].n = cl[k] + ch * 23; c[ch][k].buf = calloc(c[ch][k].n, 4); c[ch][k].i = 0; c[ch][k].fs = 0; }
    for (int k = 0; k < 4; k++) { a[ch][k].n = al[k] + ch * 23; a[ch][k].buf = calloc(a[ch][k].n, 4); a[ch][k].i = 0; }
  }
  for (long i = 0; i < N; i++) {
    float x = (inL[i] + inR[i]) * 0.015f;
    float o[2];
    for (int ch = 0; ch < 2; ch++) {
      float s = 0;
      for (int k = 0; k < 8; k++) s += comb_p(&c[ch][k], x, room, damp);
      for (int k = 0; k < 4; k++) s = allp_p(&a[ch][k], s);
      o[ch] = s;
    }
    outL[i] += (o[0] * 0.85f + o[1] * 0.15f) * wet;
    outR[i] += (o[1] * 0.85f + o[0] * 0.15f) * wet;
  }
}

static void lp1(float *b, float fc) {
  float a = 1.f - expf(-2 * PI * fc / SR), z = 0;
  for (long i = 0; i < N; i++) { z += (b[i] - z) * a; b[i] = z; }
}
static void hp1(float *b, float fc) {
  float a = expf(-2 * PI * fc / SR), z = 0, px = 0;
  for (long i = 0; i < N; i++) { z = a * (z + b[i] - px); px = b[i]; b[i] = z; }
}

/* ---------- descrizione dei brani ---------- */
typedef struct {
  int root;           /* basso (midi) */
  int v[MAXV];        /* voicing */
  int nv;
  int fifth;          /* intervallo per il basso in levare */
} Chord;

typedef struct {
  const char *name;
  float bpm;
  float swing;
  int rhodes;
  int scale[7]; /* pitch class della scala per la melodia */
  int nch;
  Chord ch[8];
  const char *form; /* I=intro A=groove B=melodia+groove D=break O=outro, 1 lettera = 1 giro */
  uint64_t seed;
  float padAmt;
  int melLow, melHigh;
} Track;

#define C(r, f, ...) { r, {__VA_ARGS__}, sizeof((int[]){__VA_ARGS__}) / sizeof(int), f }

static Track TR[] = {
  { "brina-sul-vetro", 74, 0.60f, 0, {5, 7, 9, 10, 0, 2, 4}, 4,
    { C(41, 7, 57, 60, 64, 67), C(40, 7, 55, 59, 62, 66), C(38, 7, 53, 57, 60, 64), C(43, 7, 53, 57, 59, 64) },
    "IABBADABBAO", 11, 0.35f, 69, 84 },
  { "il-gatto-sulla-stufa", 80, 0.62f, 1, {7, 9, 11, 0, 2, 4, 6}, 4,
    { C(45, 7, 55, 59, 60, 64), C(38, 7, 54, 57, 60, 64), C(43, 7, 54, 57, 59, 62), C(48, 7, 55, 59, 62, 64) },
    "IABBADBBABO", 23, 0.2f, 67, 83 },
  { "aurora-lenta", 66, 0.58f, 0, {3, 5, 7, 8, 10, 0, 2}, 4,
    { C(39, 7, 55, 58, 62, 65), C(43, 7, 53, 58, 62, 65), C(44, 7, 55, 60, 63, 67), C(46, 7, 55, 58, 62, 65) },
    "IIABBDBADBO", 37, 0.75f, 67, 82 },
  { "binari-di-notte", 76, 0.61f, 1, {10, 0, 1, 3, 5, 6, 8}, 4,
    { C(46, 7, 56, 60, 61, 65), C(39, 7, 55, 58, 61, 65), C(44, 7, 55, 60, 63, 67), C(41, 7, 56, 60, 63, 67) },
    "IABBADABBAO", 51, 0.3f, 68, 84 },
  { "te-alle-cinque", 84, 0.63f, 0, {0, 2, 4, 5, 7, 9, 11}, 4,
    { C(48, 7, 59, 62, 64, 67), C(45, 7, 55, 59, 61, 64), C(38, 7, 53, 57, 60, 64), C(43, 7, 53, 57, 59, 64) },
    "IABBADBBABO", 77, 0.25f, 67, 84 },
  { "lanterne", 70, 0.6f, 1, {2, 4, 6, 7, 9, 11, 1}, 4,
    { C(43, 7, 54, 57, 59, 62), C(47, 7, 54, 57, 62, 64), C(40, 7, 55, 59, 62, 66), C(45, 7, 55, 59, 61, 64) },
    "IABBDBADBBO", 91, 0.45f, 66, 81 },
};

/* motivo melodico: posizioni (in sedicesimi su 2 battute) e passi di scala */
typedef struct { int n; int pos[12]; int len[12]; int step[12]; } Motif;

static void make_motif(Motif *m) {
  m->n = 0;
  int p = (int)(rnd() * 3) * 2;
  while (p < 30 && m->n < 9) {
    m->pos[m->n] = p;
    int l = (rnd() < 0.5f) ? 2 : (rnd() < 0.6f ? 4 : 6);
    if (rnd() < 0.15f) l = 1 + (rnd() < 0.5f);
    m->len[m->n] = l;
    float r = rnd();
    m->step[m->n] = r < 0.3f ? 1 : r < 0.55f ? -1 : r < 0.7f ? 2 : r < 0.85f ? -2 : r < 0.93f ? 0 : 3 * (rnd() < 0.5f ? 1 : -1);
    m->n++;
    p += l + (rnd() < 0.35f ? 2 : 0) + (rnd() < 0.15f ? 4 : 0);
  }
}

static int scale_note(const int *sc, int idx) {
  /* indice di scala -> midi a partire da C4 = 60 */
  int oct = idx >= 0 ? idx / 7 : -((-idx + 6) / 7);
  int d = idx - oct * 7;
  return 60 + oct * 12 + sc[d] + (sc[d] < sc[0] ? 12 : 0);
}

static int nearest_scale_idx(const int *sc, int midi) {
  int best = 0, bd = 999;
  for (int i = -7; i < 28; i++) {
    int d = abs(scale_note(sc, i) - midi);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

int main(int argc, char **argv) {
  if (argc < 3) { fprintf(stderr, "uso: lofi <n> out.wav\n"); return 1; }
  int ti = atoi(argv[1]);
  int nt = sizeof(TR) / sizeof(TR[0]);
  if (ti < 0 || ti >= nt) { fprintf(stderr, "brano 0..%d\n", nt - 1); return 1; }
  Track *T = &TR[ti];
  rs ^= T->seed * 0x9E3779B97F4A7C15ull;
  for (int i = 0; i < 20; i++) xr();

  float beat = 60.f / T->bpm;
  float bar = beat * 4;
  int nseg = (int)strlen(T->form);
  int bars = nseg * T->nch;
  float total = bars * bar + 6.f;
  N = (long)(total * SR);
  float **all[] = {&pianoL, &pianoR, &bassB, &drumL, &drumR, &padL, &padR, &sendL, &sendR, &duck};
  for (int i = 0; i < 10; i++) *all[i] = calloc(N, sizeof(float));

  Motif mA, mB;
  make_motif(&mA);
  make_motif(&mB);
  int melIdx = nearest_scale_idx(T->scale, (T->melLow + T->melHigh) / 2);

  double t0 = 1.0;
  int seenB = 0;
  for (int sgi = 0; sgi < nseg; sgi++) {
    char sg = T->form[sgi];
    int drums = (sg == 'A' || sg == 'B');
    int mel = (sg == 'B') || (sg == 'D' && rnd() < 0.5f);
    int bassOn = sg != 'I' && sg != 'O';
    if (sg == 'O') bassOn = 1;
    if (sg == 'B') seenB++;
    for (int b = 0; b < T->nch; b++) {
      int gbar = sgi * T->nch + b;
      double bt = t0 + gbar * bar;
      Chord *c = &T->ch[b];
      float sw = T->swing;
      #define POS8(k) (bt + ((k) / 2) * beat + (((k) & 1) ? beat * sw : 0))
      #define POS16(k) (bt + ((k) / 4) * beat + (((k) % 4) == 0 ? 0 : ((k) % 4) == 1 ? beat * sw * 0.5f : ((k) % 4) == 2 ? beat * sw : beat * (sw + (1 - sw) * 0.5f)))
      float fade = 1.f;
      if (sg == 'O') fade = 1.f - (float)b / T->nch * 0.6f;
      /* accordi */
      int comp = (sg == 'A' || sg == 'B') ? 1 : 0;
      float pv = (0.55f + rnd() * 0.12f) * fade;
      float roll = 0.018f + rnd() * 0.02f;
      for (int k = 0; k < c->nv; k++) {
        float d = comp ? beat * 1.6f : bar * 0.95f;
        float pan = -0.25f + 0.5f * k / (c->nv - 1);
        if (T->rhodes) rhodes(bt + k * roll * 0.6f + rnds() * 0.004f, c->v[k], pv, d, pan, 0.45f);
        else piano(bt + k * roll + rnds() * 0.004f, c->v[k], pv, d, pan, 0.5f);
      }
      if (comp) {
        /* "e del 2" e anticipo sul 4 */
        if (rnd() < 0.7f) {
          for (int k = 1; k < c->nv; k++) {
            float pan = -0.25f + 0.5f * k / (c->nv - 1);
            double tt = POS8(3) + rnds() * 0.005f;
            if (T->rhodes) rhodes(tt, c->v[k], pv * 0.62f, beat * 0.5f, pan, 0.4f);
            else piano(tt, c->v[k], pv * 0.6f, beat * 0.45f, pan, 0.45f);
          }
        }
        if (rnd() < 0.45f) {
          for (int k = 0; k < c->nv; k++) {
            double tt = POS8(7) + k * 0.012f;
            if (T->rhodes) rhodes(tt, c->v[k] + 12 * (k == c->nv - 1), pv * 0.45f, beat * 0.4f, 0.2f, 0.5f);
            else piano(tt, c->v[k] + 12 * (k == c->nv - 1), pv * 0.45f, beat * 0.4f, 0.2f, 0.5f);
          }
        }
      }
      /* pad */
      if (T->padAmt > 0.f && sg != 'I') {
        for (int k = 0; k < c->nv; k++) pad(bt, c->v[k], T->padAmt * fade * (sg == 'D' ? 1.4f : 1.f), bar * 0.98f);
      } else if (T->padAmt > 0.5f) {
        for (int k = 0; k < c->nv; k++) pad(bt, c->v[k], T->padAmt * 0.7f, bar * 0.98f);
      }
      /* basso */
      if (bassOn) {
        float bv = (0.9f + rnd() * 0.1f) * fade;
        bass(bt, c->root, bv, beat * 1.5f);
        if (rnd() < 0.6f) bass(POS8(3), c->root + (rnd() < 0.5f ? 12 : 0), bv * 0.7f, beat * 0.4f);
        if (rnd() < 0.7f) bass(bt + beat * 2, c->root + c->fifth, bv * 0.85f, beat * 1.1f);
        Chord *nx = &T->ch[(b + 1) % T->nch];
        if (rnd() < 0.5f) {
          int ap = nx->root + (rnd() < 0.5f ? -1 : 1);
          bass(POS8(7), ap, bv * 0.7f, beat * 0.4f);
        }
      }
      /* batteria */
      if (drums && !(sg == 'A' && sgi == 1 && b == 0 && 0)) {
        float dv = fade;
        kick(bt + rnds() * 0.003f, 0.95f * dv);
        if (rnd() < 0.55f) kick(POS8(3) + 0.01f, 0.6f * dv);
        if (rnd() < 0.35f) kick(POS8(5), 0.7f * dv);
        else kick(bt + beat * 2 + 0.005f, 0.8f * dv);
        snare(bt + beat + 0.018f + rnds() * 0.004f, 0.85f * dv, 0.08f);
        snare(bt + beat * 3 + 0.02f + rnds() * 0.004f, 0.9f * dv, 0.08f);
        if (rnd() < 0.3f) snare(POS16(15), 0.22f * dv, 0.1f);
        for (int k = 0; k < 8; k++) {
          float v = (k & 1) ? 0.55f : 0.9f;
          v *= 0.8f + rnd() * 0.3f;
          int open = (k == 7 && rnd() < 0.25f);
          hat(POS8(k) + rnds() * 0.004f, v * dv, open, 0.25f);
          if (rnd() < 0.12f) hat(POS16(k * 2 + 1), 0.35f * dv, 0, 0.25f);
        }
        if (sg == 'B' && seenB > 1) for (int k = 0; k < 16; k += 2) shaker(POS16(k) + 0.01f, (k % 4 == 2) ? 0.9f : 0.5f);
      }
      /* melodia: motivo su due battute */
      if (mel && (b % 2 == 0)) {
        Motif *m = ((b / 2) % 2 == 0) ? &mA : &mB;
        int vary = rnd() < 0.35f;
        for (int k = 0; k < m->n; k++) {
          int st = m->step[k];
          if (vary && rnd() < 0.3f) st += rnd() < 0.5f ? 1 : -1;
          melIdx += st;
          int midi = scale_note(T->scale, melIdx);
          while (midi > T->melHigh) { melIdx -= 7; midi = scale_note(T->scale, melIdx); }
          while (midi < T->melLow) { melIdx += 7; midi = scale_note(T->scale, melIdx); }
          int pos = m->pos[k];
          Chord *cc = &T->ch[(b + pos / 16) % T->nch];
          /* sui tempi forti aggancia una nota dell'accordo */
          if (pos % 4 == 0) {
            int best = midi, bd = 99;
            for (int q = 0; q < cc->nv; q++) {
              for (int o = -24; o <= 36; o += 12) {
                int cand = cc->v[q] + o;
                int d = abs(cand - midi);
                if (d < bd && cand >= T->melLow - 2 && cand <= T->melHigh + 2) { bd = d; best = cand; }
              }
            }
            midi = best;
            melIdx = nearest_scale_idx(T->scale, midi);
          }
          double bt2 = t0 + (gbar + pos / 16) * bar;
          int p16 = pos % 16;
          double tt = bt2 + (p16 / 4) * beat + ((p16 % 4) == 2 ? beat * sw : (p16 % 4) == 1 ? beat * sw * 0.5f : (p16 % 4) == 3 ? beat * (sw + (1 - sw) * 0.5f) : 0);
          tt += rnds() * 0.008f + 0.006f;
          float d = m->len[k] * beat / 4.f * 1.05f;
          float v = (0.55f + rnd() * 0.18f) * fade * (pos % 8 == 0 ? 1.1f : 1.f);
          if (T->rhodes) rhodes(tt, midi, v * 0.95f, d, 0.15f, 0.6f);
          else piano(tt, midi, v, d, 0.12f, 0.65f);
          if (rnd() < 0.18f && k + 1 < m->n) {
            /* nota d'abbellimento */
            int gm = scale_note(T->scale, melIdx + 1);
            if (T->rhodes) rhodes(tt - 0.06f, gm, v * 0.4f, 0.05f, 0.15f, 0.5f);
            else piano(tt - 0.06f, gm, v * 0.4f, 0.05f, 0.12f, 0.5f);
          }
        }
      }
    }
  }

  /* ---------- mix ---------- */
  lp1(pianoL, 3800); lp1(pianoR, 3800);
  lp1(pianoL, 6500); lp1(pianoR, 6500);
  lp1(drumL, 7000); lp1(drumR, 7000);
  lp1(bassB, 900);
  hp1(bassB, 35);
  lp1(padL, 2200); lp1(padR, 2200);

  float *mL = calloc(N, 4), *mR = calloc(N, 4);
  {
    double ep = 0, eb = 0, ed = 0, ea = 0;
    for (long i = 0; i < N; i++) { ep += pianoL[i] * pianoL[i]; eb += bassB[i] * bassB[i]; ed += drumL[i] * drumL[i]; ea += padL[i] * padL[i]; }
    fprintf(stderr, "rms piano %.4f basso %.4f batteria %.4f pad %.4f\n", sqrt(ep / N), sqrt(eb / N), sqrt(ed / N), sqrt(ea / N));
  }
  for (long i = 0; i < N; i++) {
    float d = 1.f - duck[i];
    float dr = 1.f;
    /* batteria leggermente "polverosa": saturazione morbida */
    float dl = tanhf(drumL[i] * 1.8f) / 1.8f * dr, drr = tanhf(drumR[i] * 1.8f) / 1.8f * dr;
    mL[i] = pianoL[i] * d * 2.0f + bassB[i] * d * 0.5f + dl * 0.85f + padL[i] * d * 1.7f;
    mR[i] = pianoR[i] * d * 2.0f + bassB[i] * d * 0.5f + drr * 0.85f + padR[i] * d * 1.7f;
  }
  reverb(sendL, sendR, mL, mR, 0.86f, 0.45f, 1.5f);

  /* vinile: fruscio e crepitii */
  float hz = 0, hz2 = 0;
  for (long i = 0; i < N; i++) {
    hz += (rnds() - hz) * 0.12f;
    hz2 += (hz - hz2) * 0.3f;
    float hiss = hz2 * 0.0045f;
    float cr = 0;
    if (rnd() < 6.f / SR) cr = rnds() * (0.02f + 0.06f * rnd() * rnd());
    mL[i] += hiss + cr;
    mR[i] += hiss * 0.9f + cr * 0.8f;
  }
  /* code di crepitio filtrate */
  lp1(mL, 11000); lp1(mR, 11000);

  /* wow & flutter con linea di ritardo modulata */
  int D = 2048;
  float *oL = calloc(N, 4), *oR = calloc(N, 4);
  for (long i = 0; i < N; i++) {
    float tt = (float)i / SR;
    float del = 0.010f * SR + 0.0011f * SR * sinf(2 * PI * 0.48f * tt) + 0.00012f * SR * sinf(2 * PI * 6.3f * tt);
    float pos = i - del;
    long p0 = (long)floorf(pos);
    float fr = pos - p0;
    if (p0 < 1 || p0 + 2 >= N) continue;
    /* interpolazione cubica di Hermite */
    for (int ch = 0; ch < 2; ch++) {
      float *s = ch ? mR : mL;
      float y0 = s[p0 - 1], y1 = s[p0], y2 = s[p0 + 1], y3 = s[p0 + 2];
      float c0 = y1, c1 = 0.5f * (y2 - y0), c2 = y0 - 2.5f * y1 + 2 * y2 - 0.5f * y3, c3 = 0.5f * (y3 - y0) + 1.5f * (y1 - y2);
      float v = ((c3 * fr + c2) * fr + c1) * fr + c0;
      (ch ? oR : oL)[i] = v;
    }
  }
  (void)D;
  hp1(oL, 28); hp1(oR, 28);

  /* normalizzazione + saturazione morbida + dissolvenze */
  double acc = 0;
  float peak = 0;
  for (long i = 0; i < N; i++) { acc += oL[i] * oL[i] + oR[i] * oR[i]; }
  float rms = sqrtf(acc / (2.0 * N));
  float g = 0.13f / (rms + 1e-9f);
  long fadeOut = (long)(7.f * SR), fadeIn = (long)(0.8f * SR);
  for (long i = 0; i < N; i++) {
    float e = 1.f;
    if (i < fadeIn) e = (float)i / fadeIn;
    if (i > N - fadeOut) e = (float)(N - i) / fadeOut;
    e = e * e * (3 - 2 * e);
    oL[i] = tanhf(oL[i] * g) * e;
    oR[i] = tanhf(oR[i] * g) * e;
    if (fabsf(oL[i]) > peak) peak = fabsf(oL[i]);
    if (fabsf(oR[i]) > peak) peak = fabsf(oR[i]);
  }
  float ng = 0.93f / peak;
  if (ng > 1.f) ng = 1.f;

  FILE *fo = fopen(argv[2], "wb");
  int32_t dsz = N * 4;
  int32_t hdr[] = {0x46464952, 36 + dsz, 0x45564157, 0x20746d66, 16, 0x00020001, SR, SR * 4, 0x00100004, 0x61746164, dsz};
  fwrite(hdr, 4, 11, fo);
  for (long i = 0; i < N; i++) {
    int16_t s[2] = {(int16_t)lrintf(oL[i] * ng * 32767), (int16_t)lrintf(oR[i] * ng * 32767)};
    fwrite(s, 2, 2, fo);
  }
  fclose(fo);
  fprintf(stderr, "%s: %d battute, %.1f s, rms %.3f, picco %.3f\n", T->name, bars, total, rms, peak);
  return 0;
}
