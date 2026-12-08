import {locations} from "../../data/mockTargets"

export function isMatch(id){
    const position = locations.find((location) => id === location.id);
    if(!position) return null;
    return {x:position.x, y: position.y};
}