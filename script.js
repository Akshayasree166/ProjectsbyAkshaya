function getInput(){
    let f=parseInt(document.getElementById("frames").value);
    let ref=document.getElementById("ref").value.split(" ").map(Number);
    return {f,ref};
}

function show(res){

    let steps = res.steps;
    let status = res.status;
    let ref = res.ref;
    let maxFrames = Math.max(...steps.map(s=>s.length));

    let html="<table>";

    // Page reference row
    html+="<tr><th>Reference</th>";
    ref.forEach(r=> html+="<th>"+r+"</th>");
    html+="</tr>";

    // Frame rows (vertical boxes)
    for(let f=maxFrames-1; f>=0; f--){
        html+="<tr><th>Frame "+(maxFrames-f)+"</th>";
        steps.forEach(s=>{
            html+="<td>"+(s[f]!==undefined?s[f]:"")+"</td>";
        });
        html+="</tr>";
    }

    // Hit/Miss row
    html+="<tr><th>Status</th>";
    status.forEach(s=>{
        html+="<td>"+s+"</td>";
    });
    html+="</tr>";

    html+="</table><br>";
    html+="Total Page Faults = "+res.faults;

    document.getElementById("output").innerHTML=html;
}



/* FIFO */
function runFIFO(){
    let {f,ref}=getInput();
    let frames=[],faults=0,hits=0,i=0,steps=[],status=[];

    ref.forEach(p=>{
        if(!frames.includes(p)){
            faults++;
            status.push("Miss");

            if(frames.length<f) frames.push(p);
            else{
                frames[i]=p;
                i=(i+1)%f;
            }
        }else{
            hits++;
            status.push("Hit");
        }

        steps.push([...frames]);
    });

    show({faults,hits,steps,status,ref});
}

/* LRU */
function runLRU(){
    let {f,ref}=getInput();
    let frames=[],recent={},faults=0,hits=0,steps=[],status=[];

    ref.forEach((p,i)=>{
        if(frames.includes(p)){
            hits++;
            status.push("Hit");
        }else{
            faults++;
            status.push("Miss");

            if(frames.length<f)
                frames.push(p);
            else{
                let lru=frames.reduce((a,b)=>
                    recent[a]<recent[b]?a:b);
                frames[frames.indexOf(lru)]=p;
            }
        }

        recent[p]=i;
        steps.push([...frames]);
    });

    show({faults,hits,steps,status,ref});
}

/* Optimal */
function runOptimal(){
    let {f,ref}=getInput();
    let frames=[],faults=0,hits=0,steps=[];
    ref.forEach((p,i)=>{
        if(frames.includes(p)) hits++;
        else{
            faults++;
            if(frames.length<f) frames.push(p);
            else{
                let far=-1,index=-1;
                frames.forEach((fr,j)=>{
                    let next=ref.slice(i+1).indexOf(fr);
                    if(next==-1){ index=j; return; }
                    if(next>far){ far=next; index=j; }
                });
                frames[index]=p;
            }
        }
        steps.push([...frames]);
    });
    show({faults,hits,steps});
}

/* LFU */
function runMRU(){
    let {f,ref}=getInput();
    let frames=[],recent={},faults=0,hits=0,steps=[],status=[];

    ref.forEach((p,i)=>{
        if(frames.includes(p)){
            hits++;
            status.push("Hit");
        }else{
            faults++;
            status.push("Miss");

            if(frames.length<f)
                frames.push(p);
            else{
                // find most recently used
                let mru=frames.reduce((a,b)=>
                    recent[a]>recent[b]?a:b);

                frames[frames.indexOf(mru)] = p;
            }
        }

        recent[p]=i;
        steps.push([...frames]);
    });

    show({faults,hits,steps,status,ref});
}

