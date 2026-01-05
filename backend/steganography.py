from PIL import Image

# -------------------- TEXT LSB --------------------

def encode_text_to_image(image_file, text):
    image = Image.open(image_file)
    if image.mode != 'RGB':
        image = image.convert('RGB')

    text += "###"  #  end marker
    binary_text = ''.join(format(ord(c), '08b') for c in text)
    pixels = list(image.getdata())

    if len(binary_text) > len(pixels) * 3:
        raise ValueError("Text too long for this image")

    new_pixels = []
    data_index = 0

    for r, g, b in pixels:
        if data_index < len(binary_text):
            r = (r & ~1) | int(binary_text[data_index])
            data_index += 1
        if data_index < len(binary_text):
            g = (g & ~1) | int(binary_text[data_index])
            data_index += 1
        if data_index < len(binary_text):
            b = (b & ~1) | int(binary_text[data_index])
            data_index += 1
        new_pixels.append((r, g, b))

    encoded_image = Image.new(image.mode, image.size)
    encoded_image.putdata(new_pixels)
    return encoded_image


def decode_text_from_image(image_file):
    image = Image.open(image_file)
    if image.mode != 'RGB':
        image = image.convert('RGB')

    pixels = image.getdata()
    bits = []
    decoded_chars = []
    byte = ""

    for pixel in pixels:
        for color in pixel[:3]:  # r, g, b
            bits.append(str(color & 1))
            # Stop building bits every 8 bits
            if len(bits) == 8:
                byte = ''.join(bits)
                bits.clear()
                char = chr(int(byte, 2))
                decoded_chars.append(char)
                # Check for delimiter
                if len(decoded_chars) >= 3 and ''.join(decoded_chars[-3:]) == "###":
                    decoded_text = ''.join(decoded_chars[:-3])
                    return decoded_text  

    # fallback if no delimiter
    return ''.join(decoded_chars)


# -------------------- IMAGE LSB -----------------------

def encode_image_to_image(carrier_image, hidden_image):
    carrier = carrier_image.convert("RGB")
    hidden = hidden_image.convert("RGB")

    carrier_pixels = list(carrier.getdata())
    hidden_pixels = list(hidden.getdata())

    if len(hidden_pixels) > len(carrier_pixels):
        raise ValueError("Hidden image is too large to encode in the carrier image.")

    new_pixels = []
    for i in range(len(hidden_pixels)):
        carrier_pixel = carrier_pixels[i]
        hidden_pixel = hidden_pixels[i]

        r = (carrier_pixel[0] & ~3) | (hidden_pixel[0] >> 6)
        g = (carrier_pixel[1] & ~3) | (hidden_pixel[1] >> 6)
        b = (carrier_pixel[2] & ~3) | (hidden_pixel[2] >> 6)

        new_pixels.append((r, g, b))

    # Append the remaining carrier pixels
    new_pixels.extend(carrier_pixels[len(hidden_pixels):])

    encoded_image = Image.new(carrier.mode, carrier.size)
    encoded_image.putdata(new_pixels)
    return encoded_image

def decode_image_from_image(stego_file, hidden_size):
    stego = stego_file.convert("RGB")

    stego_pixels = list(stego.getdata())
    hidden_pixels = []

    total_hidden_pixels = hidden_size[0] * hidden_size[1]

    if total_hidden_pixels > len(stego_pixels):
        raise ValueError("Hidden image size is too large for the provided stego image.")

    for i in range(total_hidden_pixels):
        stego_pixel = stego_pixels[i]
        r = (stego_pixel[0] & 3) << 6
        g = (stego_pixel[1] & 3) << 6
        b = (stego_pixel[2] & 3) << 6
        hidden_pixels.append((r, g, b))

    hidden_image = Image.new('RGB', hidden_size)
    hidden_image.putdata(hidden_pixels)
    return hidden_image