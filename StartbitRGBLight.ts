/**
 * StartbitRGBLight package
 */

enum StartbitRGBColors {
    //% block="красный"
    Red = 1,
    //% block="оранжевый"
    Orange = 2,
    //% block="жёлтый"
    Yellow = 3,
    //% block="зелёный"
    Green = 4,
    //% block="синий"
    Blue = 5,
    //% block="индиго"
    Indigo = 6,
    //% block="фиолетовый"
    Violet = 7,
    //% block="пурпурный"
    Purple = 8,
    //% block="белый"
    White = 9
}

 enum StartbitLights {
    //% block="Светодиод 1"
    Light1 = 0x00,
    //% block="Светодиод 2"
    Light2 = 0x01,
    //% block="Светодиод 3"
    Light3 = 0x02,
    //% block="Светодиод 4"
     Light4 = 0x03,
    //% block="Светодиод 5"
     Light5 = 0x04,
    //% block="Светодиод 6"
     Light6 = 0x05,
    //% block="Все"
     All = 0x06
}

enum StartbitLightsBelt {
        //% block="Светодиод 1"
        Light1 = 0x00,
        //% block="Светодиод 2"
        Light2 = 0x01,
        //% block="Светодиод 3"
        Light3 = 0x02,
        //% block="Светодиод 4"
         Light4 = 0x03,
        //% block="Светодиод 5"
         Light5 = 0x04,
        //% block="Светодиод 6"
        Light6 = 0x05,
        //% block="Светодиод 7"
        Light7 = 0x06,
        //% block="Светодиод 8"
        Light8 = 0x07,
        //% block="Светодиод 9"
        Light9 = 0x08,
        //% block="Светодиод 10"
        Light10 = 0x09,
        //% block="Светодиод 11"
        Light11 = 0x0A,
        //% block="Светодиод 12"
        Light12 = 0x0B,
        //% block="Светодиод 13"
        Light13 = 0x0C,
        //% block="Светодиод 14"
        Light14 = 0x0D,
        //% block="Светодиод 15"
        Light15 = 0x0E,
        //% block="Все"
        All = 0x0F
}

/**
 * Different modes for RGB or RGB+W RGBLight QbitRGBColors
 */
enum StartbitRGBPixelMode {
    //% block="RGB (формат GRB)"
    RGB = 0,
    //% block="RGB+W"
    RGBW = 1,
    //% block="RGB (формат RGB)"
    RGB_RGB = 2
}

/**
 * QbitRGBLight Functions
 */
namespace StartbitRGBLight {
    //% shim=sendBufferAsm
    //% parts="QbitRGBLight"
    function sendBuffer(buf: Buffer, pin: DigitalPin) {

    }

    /**
    * A LHQbitRGBLight class
    */
    export class LHstartbitRGBLight {
        buf: Buffer;
        pin: DigitalPin;
        // TODO: encode as bytes instead of 32bit
        brightness: number;
        start: number; // start offset in LED strip
        _length: number; // number of LEDs
        _mode: StartbitRGBPixelMode;

        setBrightness(brightness: number): void {
            this.brightness = brightness & 0xff;
        }

        setPin(pin: DigitalPin): void {
            this.pin = pin;
            pins.digitalWritePin(this.pin, 0);
            // don't yield to avoid races on initialization
        }

        setBeltPixelColor(pixeloffset: number, rgb: StartbitRGBColors): void {
            if (pixeloffset == 15)//全部
            {
                for (let i = 0; i < this._length; i++)
                {
                    this.setPixelRGB(i, rgb);     
                }
            }
            else
            {
                this.setPixelRGB(pixeloffset * 3, rgb);
                this.setPixelRGB(pixeloffset * 3 + 1, rgb);
                this.setPixelRGB(pixeloffset*3 + 2, rgb);
            }
            
        }

        setPixelColor(pixeloffset: number, rgb: StartbitRGBColors): void {
            if (pixeloffset == this._length)//全部
            {
                for (let i = 0; i < this._length; i++)
                {
                    this.setPixelRGB(i, rgb);     
                }
            }
            else
            {
                this.setPixelRGB(pixeloffset, rgb);
            }
            
        }

        private setPixelRGB(pixeloffset: number, rgb: StartbitRGBColors): void {
            if (pixeloffset < 0
                || pixeloffset >= this._length)
                return;
            let tureRgb = 0;
                switch (rgb)
                {
                    case StartbitRGBColors.Red:
                        tureRgb = 0xFF0000;
                        break;    
    
                    case StartbitRGBColors.Orange:
                        tureRgb = 0xFFA500;    
                        break;    
    
                    case StartbitRGBColors.Yellow:
                        tureRgb = 0xFFFF00;
                        break;    
                        
                    case StartbitRGBColors.Green:
                        tureRgb = 0x00FF00;    
                        break;    
    
                    case StartbitRGBColors.Blue:
                        tureRgb = 0x0000FF;
                        break;    
                        
                    case StartbitRGBColors.Indigo:
                        tureRgb = 0x4b0082;    
                        break;    
    
                    case StartbitRGBColors.Violet:
                        tureRgb = 0x8a2be2;
                        break;    
                        
                    case StartbitRGBColors.Purple:
                        tureRgb = 0xFF00FF;    
                        break;   
    
                    case StartbitRGBColors.White:
                        tureRgb = 0xFFFFFF;    
                        break;   
                }

            let stride = this._mode === StartbitRGBPixelMode.RGBW ? 4 : 3;
            pixeloffset = (pixeloffset + this.start) * stride;

            let red = unpackR(tureRgb);
            let green = unpackG(tureRgb);
            let blue = unpackB(tureRgb);

            let br = this.brightness;
            if (br < 255) {
                red = (red * br) >> 8;
                green = (green * br) >> 8;
                blue = (blue * br) >> 8;
            }
            this.setBufferRGB(pixeloffset, red, green, blue)
        }

        private setBufferRGB(offset: number, red: number, green: number, blue: number): void {
            if (this._mode === StartbitRGBPixelMode.RGB_RGB) {
                this.buf[offset + 0] = red;
                this.buf[offset + 1] = green;
            } else {
                this.buf[offset + 0] = green;
                this.buf[offset + 1] = red;
            }
            this.buf[offset + 2] = blue;
        }

        show() {
            sendBuffer(this.buf, this.pin);
        }

        clear(): void {
            const stride = this._mode === StartbitRGBPixelMode.RGBW ? 4 : 3;
            this.buf.fill(0, this.start * stride, this._length * stride);
            this.show();
        }
    }
    export function create(pin: DigitalPin, numleds: number, mode: StartbitRGBPixelMode): LHstartbitRGBLight {
        let light = new LHstartbitRGBLight();
        let stride = mode === StartbitRGBPixelMode.RGBW ? 4 : 3;
        light.buf = pins.createBuffer(numleds * stride);
        light.start = 0;
        light._length = numleds;
        light._mode = mode;
        light.setBrightness(255);
        light.setPin(pin);
        return light;
    }

    function packRGB(a: number, b: number, c: number): number {
        return ((a & 0xFF) << 16) | ((b & 0xFF) << 8) | (c & 0xFF);
    }
    function unpackR(rgb: number): number {
        let r = (rgb >> 16) & 0xFF;
        return r;
    }
    function unpackG(rgb: number): number {
        let g = (rgb >> 8) & 0xFF;
        return g;
    }
    function unpackB(rgb: number): number {
        let b = (rgb) & 0xFF;
        return b;
    }
}
