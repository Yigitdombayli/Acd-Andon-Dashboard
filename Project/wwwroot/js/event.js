class EventManager {
    static bindGridEvents(grid, id) {
        if (!grid) return;

        let g = (id !== undefined ? 'grid' + id : '');

        grid.on('added removed change', (event, items) => {
            let str = '';
            items.forEach((item) => {
                str += ' (' + item.x + ',' + item.y + ' ' + item.w + 'x' + item.h + ')';
            });
            console.log((g || items[0].grid.opts.id) + ' ' + event.type + ' ' + items.length + ' items (x,y w h):' + str);
        })
            .on('enable', (event) => {
                let el = event.target;
                console.log((g || el.gridstackNode.grid.opts.id) + ' enable');
            })
            .on('disable', (event) => {
                let el = event.target;
                console.log((g || el.gridstackNode.grid.opts.id) + ' disable');
            })
            .on('dragstart', (event, el) => {
                let n = el.gridstackNode;
                let x = el.getAttribute('gs-x');
                let y = el.getAttribute('gs-y');
                console.log((g || el.gridstackNode.grid.opts.id) + ' dragstart ' + (n.content || '') + ' pos: (' + n.x + ',' + n.y + ') = (' + x + ',' + y + ')');
            })
            .on('drag', (event, el) => {
            })
            .on('dragstop', (event, el) => {
                let n = el.gridstackNode;
                let x = el.getAttribute('gs-x');
                let y = el.getAttribute('gs-y');
                console.log((g || el.gridstackNode.grid.opts.id) + ' dragstop ' + (n.content || '') + ' pos: (' + n.x + ',' + n.y + ') = (' + x + ',' + y + ')');
            })
            .on('dropped', (event, previousNode, newNode) => {
                if (previousNode) {
                    console.log((g || previousNode.grid.opts.id) + ' dropped - Removed widget from grid:', previousNode);
                }
                if (newNode) {
                    console.log((g || newNode.grid.opts.id) + ' dropped - Added widget in grid:', newNode);
                }
            })
            .on('resizestart', (event, el) => {
                let n = el.gridstackNode;
                let rec = el.getBoundingClientRect();
                console.log(`${g || el.gridstackNode.grid.opts.id} resizestart ${n.content || ''} size: (${n.w}x${n.h}) = (${Math.round(rec.width)}x${Math.round(rec.height)})px`);
            })
            .on('resize', (event, el) => {
                let n = el.gridstackNode;
                let rec = el.getBoundingClientRect();
                console.log(`${g || el.gridstackNode.grid.opts.id} resize ${n.content || ''} size: (${n.w}x${n.h}) = (${Math.round(rec.width)}x${Math.round(rec.height)})px`);
            })
            .on('resizestop', (event, el) => {
                let n = el.gridstackNode;
                let rec = el.getBoundingClientRect();
                console.log(`${g || el.gridstackNode.grid.opts.id} resizestop ${n.content || ''} size: (${n.w}x${n.h}) = (${Math.round(rec.width)}x${Math.round(rec.height)})px`);
            });
    }
}

function addEvents(grid, id) {
    EventManager.bindGridEvents(grid, id);
}