import QRCode from 'qrcode';

export const generateQRCodeDataUrl = async (text) => {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      color: {
        dark: '#2563EB', // Blue
        light: '#FFFFFF' // White
      },
      width: 300,
      margin: 2
    });
    return dataUrl;
  } catch (error) {
    console.error('QR Code generation failed:', error);
    throw new Error('Could not generate QR code ticket');
  }
};
