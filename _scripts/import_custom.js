var SETDEX_CUSTOM = {};
var showdownFormes = {
	"Kyurem-White": "Kyurem-W",
	"Kyurem-Black": "Kyurem-B",
	"Giratina-Origin": "Giratina-O",
	"Landorus-Therian": "Landorus-T",
	"Thundurus-Therian": "Thundurus-T",
	"Tornadus-Therian": "Tornadus-T",
	"Floette-Eternal": "Floette-E",
	"Wormadam-Sandy": "Wormadam-G",
	"Wormadam-Trash": "Wormadam-S",
	"Necrozma-Dusk-Mane": "Necrozma-Dusk Mane",
	"Necrozma-Dawn-Wings": "Necrozma-Dawn Wings",
	"Necrozma-Ultra": "Ultra Necrozma"
};
if (localStorage.getItem("custom") != null) {
	var SETDEX_CUSTOM = JSON.parse(localStorage.getItem("custom"));
}

var saveCustom = function () {
	//first, to parse it all from the PS format
	let string = $("#customMon").val();
	let importArray = string.split("\n");
	let splitArr = ["0"];
	let monArr = [];
	let finalArr = [];
	//console.log(importArray);

	for (var i = 0; i < importArray.length; i++) {
		if (importArray[i] === "") {
			splitArr.push(i);
		}
		if (i === importArray.length - 1) {
			splitArr.push(i);
		}
	}

	for (var j = 0; j <= splitArr.length; j++) {
		var thisMon = [];
		for (var k = splitArr[j - 1]; k <= splitArr[j]; k++) {
			if (importArray[k] != "") {
				thisMon.push(importArray[k]);
			}
		}
		monArr.push(thisMon);
	}

	for (var l = 0; l < monArr.length; l++) {
		if (monArr[l].length > 0) {
			finalArr.push(monArr[l]);
		}
	}

	console.log(finalArr);

	for (var x = 0; x < finalArr.length; x++) {
		var spreadName = document.getElementById("spreadName").value;
		if (spreadName == "") {
			spreadName = "My Custom Set";
		}
		var lines = finalArr[x];
		var species = "";
		var forme = "";
		var item = "";
		var ability = "";
		var teraType = "";
		var level = localStorage.getItem("autolevelGen" + gen);
		if (!level) {
			level = "50";
		}
		var EVs = [0, 0, 0, 0, 0, 0];
		var IVs = [31, 31, 31, 31, 31, 31];
		var nature = "Serious";
		var moves = [];
		var isGmax = false;

		/*    Pokemon Showdown Export Format
		0    Nickname (Species) @ Item
		1    Ability: Name
		2    Level: #
		3    EVs: # Stat / # Stat / # Stat
		4    Serious Nature
		5    IVs: # Stat
		6    - Move Name
		7    - Move Name
		8    - Move Name
		9    - Move Name
		    */

		if (lines[0].includes("(M)")) {
			lines[0] = lines[0].substring(0, lines[0].indexOf("(M)") - 1) +
		        lines[0].substring(lines[0].indexOf("(M)") + 3, lines[0].length);
		} else if (lines[0].includes("(F)")) {
			lines[0] = lines[0].substring(0, lines[0].indexOf("(F)")) +
		        lines[0].substring(lines[0].indexOf("(F)") + 3, lines[0].length);
		}
		if (lines[0].includes("(")) {
			firstParenth = lines[0].lastIndexOf("(");
			lastParenth = lines[0].lastIndexOf(")");
			species = lines[0].substring(firstParenth + 1, lastParenth).trim();
			spreadName = lines[0].substring(0, firstParenth).trim();
		} else {
			species = lines[0].split("@")[0].trim(); //species is always first
		}

		// How formes are handled:
		// Most Pokemon that have formes don't actually use the calc's forme system. Instead they are simply listed as separate species, which is easier to deal with.
		// Search for hasBaseForme in the pokedex to see what actually uses the forme system.

		// If something has a base forme, species gets set to the hasBaseForme in the forme's pokedex object.
		// This means that species will always be the simplest string: the name of the base species. Both for Pokemon that use the forme system and those that don't.
		// If something has a base forme, forme is set to the full string: "speciesName-formeSuffix". The way the forme object is named in the pokedex.
		// The set gets saved in localStorage custom with key species (which is hasBaseForme). Get the imported set object with SETDEX_CUSTOM[hasBaseForme][spreadName].
		// When the calc loads the set, if the custom set's forme is not "", then forme is used to load the correct pokedex object.

		// Megas have changed in how they are handled. Previously they only stored their base species name and mega stone item.
		// They would load as Mega if the item was their mega stone. The forme loading code still accommodates old Mega sets that were made before this forme import logic.
		// Currently each of the following Showdown format lines will correctly load as Mega when imported:
		// "baseSpecies-Mega @ Speciesite", "baseSpecies-Mega", "baseSpecies @ Speciesite"

		if (showdownFormes[species]) {
			species = showdownFormes[species];
		}

		if (species.endsWith("-Mega")) {
			species = "Mega " + species.substring(0, species.lastIndexOf("-Mega"));
			item = "";
		}

		if (species.toLowerCase().includes("vivillon")) {
			species = "Vivillon";
		}
		if (species.toLowerCase().includes("furfrou")) {
			species = "Furfrou";
		}

		if (species.includes("-Gmax")) {
			species = species.substring(0, species.lastIndexOf("-Gmax"));
			isGmax = true;
		}

		let dexEntry = pokedex[species];
		if (!dexEntry) {
			alert("Error: could not parse " + species + " as a valid species in the current Pokedex.");
			alert('Set not saved: "' + species + '"');
			return;
		}
		let baseForme = dexEntry.hasBaseForme;
		if (baseForme) {
			forme = species;
			species = baseForme;
		}

		if (lines[0].includes("@"))
			item = lines[0].substring(lines[0].indexOf("@") + 1).trim(); //item is always after @
			if (oldItemNames[item]) {
				item = oldItemNames[item]; // if the item has an old name, convert it to the new name
			}
		if (lines.length > 1) {
			for (let i = 1; i < lines.length; i++) {
				let line = lines[i].trim();
				if (line.includes("Ability")) {
					ability = line.substring(line.indexOf(" ") + 1).trim();
				}
				else if (line.includes("Tera Type")) {
					teraType = line.split(":")[1].trim();
				}
				else if (line.includes("Level")) {
					level = line.split(" ")[1].trim(); //level is sometimes third but uh not always
				}
				else if (line.includes("EVs")) { //If EVs are in this line
					getStatValues(EVs, line);
				}
				else if (line.includes("IVs")) { //if IVs are in this line
					getStatValues(IVs, line);
				}
				else if (line.includes("- ")) { //if there is a move in this line
					var nextMove = line.substring(line.indexOf(" ") + 1).trim();
					nextMove = nextMove.replace("[", "");
					nextMove = nextMove.replace("]", "");
					moves.push(nextMove);
				}
				else if (line.includes("Nature")) { //if nature is in this line
					nature = line.split(" ")[0].trim();
				}
			}
		}

		if (rejectSet(species, spreadName)) {
			alert('Set not saved: "' + species + '"');
			return;
		}

		customFormat = {
			"level": level,
			"forme": forme,
			"evs": {
				"hp": EVs[0],
				"at": EVs[1],
				"df": EVs[2],
				"sa": EVs[3],
				"sd": EVs[4],
				"sp": EVs[5],
			},
			"ivs": {
				"hp": IVs[0],
				"at": IVs[1],
				"df": IVs[2],
				"sa": IVs[3],
				"sd": IVs[4],
				"sp": IVs[5],
			},
			"nature": nature,
			"ability": ability,
			"item": item,
			"moves": moves,
			"isGmax": isGmax,
			"teraType": teraType,
			"startDmax": gen == 8 && $("#startGimmick").prop("checked"),
			"startTera": gen == 9 && $("#startGimmick").prop("checked")
		};

		if (SETDEX_CUSTOM[species] == null) {
			SETDEX_CUSTOM[species] = {};
		}
		SETDEX_CUSTOM[species][spreadName] = customFormat;
		localStorage.setItem("custom", JSON.stringify(SETDEX_CUSTOM));
		if (setdexAll[species] == null) {
			setdexAll[species] = {};
		}
		setdexAll[species][spreadName] = customFormat;
		alert("Set saved: " + (forme ? forme : species));
	}
	// due to updating the dexes, refreshing shouldn't be necessary
	//alert("Please refresh your page to get your custom sets to show up!");
};

// change the passed in statValuesList
function getStatValues(statValuesList, line) {
	valueList = line.split(":")[1].split("/"); //splitting it into a list of " # Stat "
	for (let i = 0; i < valueList.length; i++) {
		listElements = valueList[i].trim().split(" ");
		if (listElements[1] == "HP")
			statValuesList[0] = parseInt(listElements[0]);
		else if (listElements[1] == "Atk")
			statValuesList[1] = parseInt(listElements[0]);
		else if (listElements[1] == "Def")
			statValuesList[2] = parseInt(listElements[0]);
		else if (listElements[1] == "SpA")
			statValuesList[3] = parseInt(listElements[0]);
		else if (listElements[1] == "SpD")
			statValuesList[4] = parseInt(listElements[0]);
		else if (listElements[1] == "Spe")
			statValuesList[5] = parseInt(listElements[0]);
	}
}

function rejectSet(species, spreadName) {
	if (!pokedex[species]) {
		alert("Error: something unexpected happened when parsing `" + species + "` as a species. Please contact Silver or Eisen with a screenshot including this popup and the calc.");
		return true;
	} else if (spreadName.toLowerCase() === BLANK_SET.toLowerCase()) {
		alert("Error: cannot use " + spreadName + " as a set name. Select a different spread name.");
		return true;
	} else if (isFacilitySet(species, spreadName)) {
		alert("Error: " + spreadName + " is already an AI set. Select a different spread name.");
		return true;
	} else if (pokedex[species].hasBaseForme) {
		// This error might come up if the pokedex has an entry with a forme of a forme.
		alert("Error: recognized " + species + " as an alternate forme, but did not parse it properly. Please contact Silver or Eisen with a screenshot including this popup and the calc.");
		return true;
	}
	return false;
}
