main
	ldi	r4, str
loop
	ldb	r2, r4
	stw	r2, console_writec
	add	r4, 1
	bnz	r2, loop
	hcf

str	"hello world!"
