#include <reg51.h>

sbit LED = P1^0;

unsigned char PWM_WIDTH = 0;
unsigned char PWM_COUNTER = 0;

void Delay_ms(unsigned int ms) {
    unsigned int i, j;
    for (i = ms; i > 0; i--)
        for (j = 110; j > 0; j--);
}

void Timer0_Init() {
    TMOD |= 0x02;
    TH0 = 0x9C;
    TL0 = 0x9C;
    EA = 1;
    ET0 = 1;
    TR0 = 1;
}

void Timer0_ISR() interrupt 1 {
    PWM_COUNTER++;
    if (PWM_COUNTER < PWM_WIDTH)
        LED = 0;
    else
        LED = 1;
}

void Breathing_Light() {
    unsigned char i;

    while (1) {
        for (i = 0; i < 255; i++) {
            PWM_WIDTH = i;
            Delay_ms(10);
        }

        for (i = 255; i > 0; i--) {
            PWM_WIDTH = i;
            Delay_ms(10);
        }
    }
}

void main() {
    LED = 1;
    Timer0_Init();
    Breathing_Light();
}
