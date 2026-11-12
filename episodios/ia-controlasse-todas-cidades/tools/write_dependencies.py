import platform,sys,importlib.metadata
from common import *
mods={}
for n in ['numpy','scipy','soundfile','Pillow','faster-whisper','edge-tts']:
 try:mods[n]=importlib.metadata.version(n)
 except importlib.metadata.PackageNotFoundError:mods[n]=None
write('sources/dependencies.json',{'python':sys.version,'platform':platform.platform(),'node':run([ENV['node'],'--version']).stdout.strip(),'ffmpeg':run([ENV['ffmpeg'],'-version']).stdout.splitlines()[0],'modules':mods,'library':str(LIB),'library_read_only':True,'paid_apis':[]})
write('sources/consumed.json',{'manifest_production_inputs':M.get('production_inputs',[]),'helpers':M.get('helpers',[]),'fonts':M.get('fonts',[]),'images':M.get('images',[]),'shaders':M.get('shaders',[]),'libraries':M.get('libraries',[]),'research_sources':M.get('research_sources',[])})
