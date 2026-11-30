import json, subprocess, sys, os
import tempfile
SP = tempfile.mkdtemp(prefix="vo-")
PROJ = sys.argv[1]
OUT = os.path.join(PROJ, "assets/voice")
# Each line: list of (text, speed, pitch_semitones, pause_after_seconds)
LINES = json.load(open(sys.argv[2]))
def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def dur(f):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]).strip())
CHAIN = ("highpass=f=70,equalizer=f=180:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1.2:g=2.5,"
         "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,aecho=0.85:0.5:28:0.08")
for li, parts in enumerate(LINES, 1):
    segs = []
    for pi, (text, speed, pitch, pause) in enumerate(parts):
        t = os.path.join(SP, f"l{li:02d}_{pi}.txt"); open(t, "w").write(text)
        raw = os.path.join(SP, f"l{li:02d}_{pi}_raw.wav")
        run(["npx","hyperframes","tts","--text-file",t,"-v","em_alex","-l","es","-s",str(speed),"-o",raw])
        # trim leading/trailing silence, shift pitch, then pad pause
        shifted = os.path.join(SP, f"l{li:02d}_{pi}.wav")
        ratio = 2 ** (pitch / 12)
        af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
              "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
              f"aresample=48000,rubberband=pitch={ratio:.5f}:formant=preserved,apad=pad_dur={pause}")
        run(["ffmpeg","-y","-i",raw,"-af",af,"-ac","1",shifted])
        segs.append(shifted)
    lst = os.path.join(SP, f"l{li:02d}.list")
    open(lst,"w").write("".join(f"file '{s}'\n" for s in segs))
    cat = os.path.join(SP, f"l{li:02d}_cat.wav")
    run(["ffmpeg","-y","-f","concat","-safe","0","-i",lst,"-c","copy",cat])
    final = os.path.join(OUT, f"l{li:02d}.wav")
    run(["ffmpeg","-y","-i",cat,"-af",CHAIN+",alimiter=limit=0.89","-ar","48000",final])
    print(f"l{li:02d} {dur(final):.3f} | " + " / ".join(p[0] for p in parts))
