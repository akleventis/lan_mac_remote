package main

import (
	"fmt"
	"os"

	"github.com/skip2/go-qrcode"
)

func main() {
	if len(os.Args) != 2 {
		fmt.Fprintln(os.Stderr, "usage: qr <url>")
		os.Exit(2)
	}
	code, err := qrcode.New(os.Args[1], qrcode.Low)
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Print(code.ToSmallString(false))
}
