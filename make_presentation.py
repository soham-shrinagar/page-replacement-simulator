from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.pagesizes import landscape
from reportlab.lib.units import inch
from pathlib import Path

out=Path('Pagewise_Presentation.pdf')
W,H=landscape((10*inch,5.625*inch))
navy=HexColor('#14243A'); teal=HexColor('#168C8C'); pale=HexColor('#EFF5F7'); muted=HexColor('#526276'); gold=HexColor('#E9A23B')
c=canvas.Canvas(str(out), pagesize=(W,H))
c.setTitle('Pagewise: Page Replacement Simulator')

def base(n,section):
    c.setFillColor(white); c.rect(0,0,W,H,fill=1,stroke=0)
    c.setFillColor(teal); c.rect(0,H-9,W,9,fill=1,stroke=0)
    c.setFont('Helvetica',9); c.setFillColor(muted); c.drawString(38,22,'PAGEWISE  /  OPERATING SYSTEMS PROJECT')
    c.drawRightString(W-38,22,f'{n:02d}  /  10')
    c.setFillColor(teal); c.setFont('Helvetica-Bold',9); c.drawString(40,H-37,section.upper())
def title(t,sub=None):
    c.setFillColor(navy); c.setFont('Helvetica-Bold',27); c.drawString(40,H-80,t)
    if sub:
        c.setFillColor(muted); c.setFont('Helvetica',12); c.drawString(42,H-102,sub)
def wrap(text,x,y,width,size=14,leading=21,color=navy,font='Helvetica'):
    c.setFont(font,size); c.setFillColor(color)
    words=text.split(); line=''; yy=y
    for word in words:
        test=(line+' '+word).strip()
        if stringWidth(test,font,size)>width and line:
            c.drawString(x,yy,line); yy-=leading; line=word
        else: line=test
    if line: c.drawString(x,yy,line); yy-=leading
    return yy
def card(x,y,w,h,heading,body,accent=teal):
    c.setFillColor(pale); c.roundRect(x,y,w,h,10,fill=1,stroke=0)
    c.setFillColor(accent); c.roundRect(x,y+h-5,w,5,2,fill=1,stroke=0)
    c.setFillColor(navy); c.setFont('Helvetica-Bold',15); c.drawString(x+16,y+h-29,heading)
    yy=y+h-53
    for line in body:
        yy=wrap(line,x+16,yy,w-32,12,17,muted)-5

def page(n,sec,t,sub=None):
    base(n,sec); title(t,sub)

# 1
base(1,'Operating Systems Project')
c.setFillColor(navy); c.setFont('Helvetica-Bold',34); c.drawString(48,H-145,'Pagewise')
c.setFillColor(teal); c.setFont('Helvetica',18); c.drawString(50,H-178,'Page Replacement Simulator')
c.setFillColor(muted); c.setFont('Helvetica',13); c.drawString(50,H-210,'A visual demonstration of how systems manage limited memory')
# frame motif
for i,p in enumerate(['7','0','1']):
    x=500+i*75; y=H/2-25
    c.setFillColor(pale); c.roundRect(x,y,62,70,8,fill=1,stroke=0)
    c.setFillColor(teal); c.setFont('Helvetica-Bold',11); c.drawCentredString(x+31,y+48,'FRAME')
    c.setFillColor(navy); c.setFont('Helvetica-Bold',22); c.drawCentredString(x+31,y+18,p)
c.setFillColor(gold); c.circle(735,H/2+10,13,fill=1,stroke=0); c.setFillColor(white); c.setFont('Helvetica-Bold',12); c.drawCentredString(735,H/2+6,'2')
wrap('When memory is full, which page should leave?',510,H/2-68,265,12,16,muted)
c.showPage()
# 2
page(2,'The Problem','Limited memory requires a choice','A new page may need space even when every frame is occupied.')
card(40,100,275,210,'1  Pages are requested',['Programs use pages as they run. Requests arrive in a particular order.'])
card(342,100,275,210,'2  Frames are limited',['Each frame holds one page. The number of available frames is finite.'])
card(644,100,275,210,'3  Choose a page to remove',['On a miss with full memory, a replacement rule selects a page to evict.'],gold)
c.showPage()
# 3
page(3,'Key Terms','A few terms explain the whole simulation','Example request sequence:  7, 0, 1, 2, 0')
for i,(h,b) in enumerate([('Page','A piece of a program’s memory.'),('Frame','One slot that can hold a page.'),('Reference string','The ordered list of page requests.'),('Hit','Requested page is already in memory.'),('Page fault','Requested page is missing and must be loaded.')]):
    x=40+(i%3)*302; y=206-(i//3)*112
    card(x,y,278,92,h,[b])
c.showPage()
# 4
page(4,'Project Overview','Pagewise makes replacement decisions visible','A browser-based educational simulator; it does not access real computer memory.')
card(40,112,420,195,'Inputs',['Page requests separated by commas or spaces','Choose 1–12 frames','Select one or more algorithms'])
card(500,112,420,195,'Outputs',['Compare faults, hits, and hit rates','See the pages in memory at each step','Use timeline and playback controls'])
c.showPage()
# 5
page(5,'Algorithms','Five rules, five replacement choices','Each rule is used when a requested page is missing and memory is full.')
alg=[('FIFO','Remove the page loaded earliest.'),('LRU','Remove the page unused for the longest time.'),('Optimal','Remove the page whose next use is farthest away.'),('Second-Chance / Clock','Give recently used pages another chance.'),('MRU','Remove the page used most recently.')]
for i,(h,b) in enumerate(alg):
    y=H-150-i*56
    c.setFillColor(teal if i!=2 else gold); c.circle(57,y+2,8,fill=1,stroke=0)
    c.setFillColor(navy); c.setFont('Helvetica-Bold',14); c.drawString(78,y,h)
    c.setFillColor(muted); c.setFont('Helvetica',13); c.drawString(280,y,b)
wrap('Optimal can inspect future requests in this simulation, so it is a theoretical benchmark rather than a practical policy.',78,62,820,10,14,muted)
c.showPage()
# 6
page(6,'Simulation','Every request follows the same process','Only the replacement rule changes between algorithms.')
steps=[('1','Check page'),('2','Hit or fault?'),('3','Use empty frame'),('4','Choose victim if full'),('5','Load and save state')]
for i,(n,label) in enumerate(steps):
    x=38+i*184
    c.setFillColor(pale); c.roundRect(x,200,158,105,10,fill=1,stroke=0)
    c.setFillColor(teal); c.circle(x+22,280,13,fill=1,stroke=0)
    c.setFillColor(white); c.setFont('Helvetica-Bold',11); c.drawCentredString(x+22,276,n)
    c.setFillColor(navy); c.setFont('Helvetica-Bold',12); c.drawCentredString(x+79,237,label)
    if i<4:
        c.setStrokeColor(teal); c.setLineWidth(2); c.line(x+160,252,x+180,252)
wrap('A hit leaves the frame contents in place. A fault loads the page, replacing another only when all frames are occupied.',55,150,830,13,19,muted)
c.showPage()
# 7
page(7,'Reading Results','Compare outcomes and inspect each step','The app records the state after every request.')
card(40,110,270,200,'Faults & hits',['Faults: requested page was missing.','Hits: requested page was already loaded.'])
card(342,110,270,200,'Hit rate',['Hits ÷ total requests × 100.','Hits + faults = total requests.'])
card(644,110,275,200,'Step-by-step view',['Timeline marks hits and faults.','Tabs and playback reveal memory state and replacements.'])
c.showPage()
# 8
page(8,'Example Run','Same requests and frames; different results','Reference string: 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2     •     Frames: 3')
vals=[('FIFO',10),('LRU',9),('Optimal',7),('Second-Chance',9),('MRU',11)]
for i,(name,v) in enumerate(vals):
    y=H-157-i*43
    c.setFillColor(navy); c.setFont('Helvetica-Bold',12); c.drawString(55,y,name)
    c.setFillColor(pale); c.roundRect(210,y-7,490,18,7,fill=1,stroke=0)
    c.setFillColor(gold if name=='Optimal' else teal); c.roundRect(210,y-7,490*v/11,18,7,fill=1,stroke=0)
    c.setFillColor(navy); c.setFont('Helvetica-Bold',12); c.drawRightString(740,y,str(v))
c.setFillColor(muted); c.setFont('Helvetica',9); c.drawString(210,54,'PAGE FAULTS  •  LOWER IS BETTER FOR THIS EXAMPLE')
wrap('Optimal has the fewest faults here because it can look ahead. Results depend on the request sequence; no rule wins every time.',55,35,850,10,13,muted)
c.showPage()
# 9
page(9,'How It Is Built','Small files handle distinct parts of the app','Input → validation → simulation → saved history → results and playback')
files=[('index.html','Controls and page structure'),('styles.css','Layout and visual styling'),('src/app.js','Input, results, and playback'),('src/validation.js','Checks page list and frame count'),('src/algorithms.js','Simulation and replacement rules'),('src/algorithms.test.js','Automated checks')]
for i,(h,b) in enumerate(files):
    x=45+(i%2)*445; y=235-(i//2)*67
    c.setFillColor(pale); c.roundRect(x,y,410,51,7,fill=1,stroke=0)
    c.setFillColor(navy); c.setFont('Courier-Bold',11); c.drawString(x+12,y+29,h)
    c.setFillColor(muted); c.setFont('Helvetica',10); c.drawString(x+174,y+29,b)
c.showPage()
# 10
page(10,'Conclusion','Pagewise turns replacement rules into visible steps','It helps compare how different choices affect memory outcomes.')
card(40,150,270,145,'1  Enter',['Use the example request sequence.'])
card(342,150,270,145,'2  Compare',['Set 3 frames and run the algorithms.'])
card(644,150,275,145,'3  Explore',['Compare faults, then step through the timeline.'])
c.setFillColor(teal); c.setFont('Helvetica-Bold',17); c.drawCentredString(W/2,92,'Different rules produce different results.')
c.save()
print(out.resolve())
