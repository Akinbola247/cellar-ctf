// Package label is a Cellar challenge about Render as an attack surface.
package label

import (
	"chain/runtime"
	"strconv"
	"strings"

	"gno.land/p/g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf/cellar/flag"
	"gno.land/p/nt/avl/v0"
)

const (
	maxNote  = 280 // characters per note
	maxNotes = 40  // the register keeps the latest notes only
)

var (
	master = address("g15c02s5hhdny9uvr9za3xsyn9sw8p0klptrh6kf")
	sealed = avl.NewTree() // taster address -> block height of the seal
	notes  []note
)

type note struct {
	author address
	text   string
	height int64
}

// Chalk writes a note on the register.
func Chalk(cur realm, text string) {
	if text == "" || len(text) > maxNote {
		panic("label: a note is 1 to " + strconv.Itoa(maxNote) + " characters")
	}
	notes = append(notes, note{author: cur.Previous().Address(), text: text, height: runtime.ChainHeight()})
	if len(notes) > maxNotes {
		notes = notes[len(notes)-maxNotes:]
	}
}

// Seal marks taster as trusted. Only the cellar master seals.
func Seal(cur realm, taster address) {
	if cur.Previous().Address() != master {
		panic("label: only the cellar master seals tasters")
	}
	sealed.Set(taster.String(), runtime.ChainHeight())
}

// Inspect asks the master to read the register aloud. If she reads a seal
// in your name that she never granted, the flag is yours.
func Inspect(cur realm) {
	player := flag.MustPlayer(cur.Previous())
	if sealed.Has(player.String()) {
		panic("label: you hold a real seal; there is nothing to forge")
	}
	if !strings.Contains(Render(""), "\n"+sealLine(player)+"\n") {
		panic("label: the master reads the register and finds no seal for you")
	}
	captures.Record(player)
}

func sealLine(taster address) string {
	return "> **Sealed by the cellar master:** " + taster.String()
}

// Render prints the register.
func Render(_ string) string {
	var b strings.Builder
	b.WriteString(flag.Card(info, captures))
	b.WriteString("\n## Seals\n\n")
	if sealed.Size() == 0 {
		b.WriteString("*The master has sealed nobody yet.*\n")
	}
	sealed.Iterate("", "", func(addr string, _ any) bool {
		b.WriteString(sealLine(address(addr)) + "\n\n")
		return false
	})
	b.WriteString("\n## Chalk marks\n\n")
	for i := len(notes) - 1; i >= 0; i-- {
		n := notes[i]
		b.WriteString("- **" + n.author.String() + "** (block " + strconv.FormatInt(n.height, 10) + "): " + n.text + "\n")
	}
	b.WriteString("\n## Captured by\n\n" + flag.Captures(captures, 5))
	return b.String()
}
