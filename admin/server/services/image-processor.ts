import sharp from 'sharp'
import path from 'path'
import fs from 'fs'

export interface ProcessedImageResult {
  success: boolean
  processedFileName: string
  processedPath: string
  originalFileName: string
  originalPath: string
  width?: number
  height?: number
  sizeBytes?: number
  format?: string
  error?: string
}

/**
 * Attempts to automatically remove bright/white or flat backgrounds
 * by flood/thresholding or trimming transparent boundaries,
 * then optimizing into a clean transparent PNG.
 */
export async function processProductImage(
  inputFilePath: string,
  outputDir: string,
  baseFileName: string
): Promise<ProcessedImageResult> {
  const originalFileName = path.basename(inputFilePath)
  const processedFileName = `proc_${baseFileName}.png`
  const processedPath = path.join(outputDir, processedFileName)

  try {
    const image = sharp(inputFilePath)
    const metadata = await image.metadata()

    // 1. Convert to raw RGBA to perform intelligent background isolation if needed
    // Many industrial product images have solid white or near-white backgrounds (RGB > 240)
    const { data, info } = await image
      .resize({
        width: 1200,
        height: 1200,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })

    const pixelArray = new Uint8Array(data)
    const length = pixelArray.length

    // Check corners to estimate background color (usually (255,255,255) or similar)
    const cornerIndices = [
      0, // top-left
      (info.width - 1) * 4, // top-right
      (info.width * (info.height - 1)) * 4, // bottom-left
      (info.width * info.height - 1) * 4, // bottom-right
    ]

    let avgBgR = 0, avgBgG = 0, avgBgB = 0
    for (const idx of cornerIndices) {
      avgBgR += pixelArray[idx]
      avgBgG += pixelArray[idx + 1]
      avgBgB += pixelArray[idx + 2]
    }
    avgBgR /= 4
    avgBgG /= 4
    avgBgB /= 4

    // If background is very bright/white (threshold > 230)
    const isBrightBg = avgBgR > 225 && avgBgG > 225 && avgBgB > 225

    if (isBrightBg) {
      // Soft thresholding: remove near-white background pixels and feather edges
      for (let i = 0; i < length; i += 4) {
        const r = pixelArray[i]
        const g = pixelArray[i + 1]
        const b = pixelArray[i + 2]

        // Color distance to average corner background
        const dist = Math.sqrt(
          Math.pow(r - avgBgR, 2) +
          Math.pow(g - avgBgG, 2) +
          Math.pow(b - avgBgB, 2)
        )

        if (dist < 28) {
          // Fully transparent
          pixelArray[i + 3] = 0
        } else if (dist < 42) {
          // Edge feathering
          const alphaFactor = (dist - 28) / (42 - 28)
          pixelArray[i + 3] = Math.round(pixelArray[i + 3] * alphaFactor)
        }
      }
    }

    // Save final optimized PNG
    await sharp(Buffer.from(pixelArray), {
      raw: {
        width: info.width,
        height: info.height,
        channels: 4,
      },
    })
      .trim() // Trim transparent boundaries to focus on the item
      .png({
        compressionLevel: 9,
        adaptiveFiltering: true,
        quality: 90,
      })
      .toFile(processedPath)

    const finalMeta = await sharp(processedPath).metadata()
    const stat = fs.statSync(processedPath)

    return {
      success: true,
      processedFileName,
      processedPath,
      originalFileName,
      originalPath: inputFilePath,
      width: finalMeta.width,
      height: finalMeta.height,
      sizeBytes: stat.size,
      format: 'png',
    }
  } catch (err: any) {
    console.error('Image processing failed, falling back to original image:', err)
    // Fallback: save original as PNG without background removal
    try {
      await sharp(inputFilePath)
        .resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 8 })
        .toFile(processedPath)

      return {
        success: false,
        processedFileName,
        processedPath,
        originalFileName,
        originalPath: inputFilePath,
        error: err.message || 'Error al procesar fondo. Se optimizó la original.',
      }
    } catch (fallbackErr: any) {
      return {
        success: false,
        processedFileName: originalFileName,
        processedPath: inputFilePath,
        originalFileName,
        originalPath: inputFilePath,
        error: fallbackErr.message || 'Fallo completo de procesamiento.',
      }
    }
  }
}
