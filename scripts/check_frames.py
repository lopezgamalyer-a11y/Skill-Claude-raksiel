import sys, subprocess, numpy as np
path = sys.argv[1]
raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-vf','scale=54:96,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 96, 54).astype(float)
sd = a.reshape(len(a), -1).std(axis=1)
print(len(a), 'frames; sd min/median:', round(sd.min(),1), round(float(np.median(sd)),1))
print('bajos (<10):', [i for i,v in enumerate(sd) if v < 10])
