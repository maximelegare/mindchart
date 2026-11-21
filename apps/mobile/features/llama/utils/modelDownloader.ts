import RNBlobUtil from "react-native-blob-util";
import { getModelDownloadUrl } from "../data/constants";

export interface DownloadProgress {
  written: number;
  total: number;
  percentage: number;
}

const MIN_MODEL_BYTES = 10_000_000;

export class ModelDownloader {
  private static detectSplitFile(filename: string) {
    const splitPattern = /^(.+)-(\d+)-of-(\d+)\.gguf$/;
    const match = filename.match(splitPattern);
    if (!match) return null;
    return {
      baseName: match[1],
      totalParts: parseInt(match[3], 10),
      padding: match[2].length,
    };
  }

  static generateSplitFilenames(filename: string): string[] {
    const info = this.detectSplitFile(filename);
    if (!info) return [filename];
    const names = [];
    for (let i = 1; i <= info.totalParts; i++) {
      const part = i.toString().padStart(info.padding, "0");
      names.push(
        `${info.baseName}-${part}-of-${info.totalParts.toString().padStart(info.padding, "0")}.gguf`
      );
    }
    return names;
  }

  static async isUsableModelFile(
    filePath: string,
    expectedBytes?: number
  ): Promise<boolean> {
    if (!(await RNBlobUtil.fs.exists(filePath))) return false;
    try {
      const stat = await RNBlobUtil.fs.stat(filePath);
      const size = Number(stat.size);
      if (!Number.isFinite(size) || size < MIN_MODEL_BYTES) return false;
      if (expectedBytes) return size >= expectedBytes * 0.95;
      return true;
    } catch {
      return false;
    }
  }

  static async removeFile(filePath: string) {
    try {
      if (await RNBlobUtil.fs.exists(filePath)) {
        await RNBlobUtil.fs.unlink(filePath);
      }
    } catch (error) {
      console.warn("Failed to remove model file:", filePath, error);
    }
  }

  async downloadModel(
    repo: string,
    filename: string,
    onProgress?: (progress: DownloadProgress) => void,
    expectedBytes?: number
  ): Promise<string> {
    const filenames = ModelDownloader.generateSplitFilenames(filename);
    const downloadDir = `${RNBlobUtil.fs.dirs.DocumentDir}/models`;

    if (!(await RNBlobUtil.fs.exists(downloadDir))) {
      await RNBlobUtil.fs.mkdir(downloadDir);
    }

    for (const file of filenames) {
      const filePath = `${downloadDir}/${file}`;
      if (await ModelDownloader.isUsableModelFile(filePath, expectedBytes)) {
        continue;
      }

      await ModelDownloader.removeFile(filePath);
      await ModelDownloader.removeFile(`${filePath}.tmp`);

      const url = getModelDownloadUrl(repo, file);
      await RNBlobUtil.config({ path: `${filePath}.tmp` })
        .fetch("GET", url)
        .progress((written, total) => {
          if (onProgress) {
            onProgress({
              written: Number(written),
              total: Number(total),
              percentage: Math.round((Number(written) / Number(total)) * 100),
            });
          }
        });
      await RNBlobUtil.fs.mv(`${filePath}.tmp`, filePath);

      if (!(await ModelDownloader.isUsableModelFile(filePath, expectedBytes))) {
        await ModelDownloader.removeFile(filePath);
        throw new Error(`Downloaded file is incomplete (${file})`);
      }
    }

    return `${downloadDir}/${filenames[0]}`;
  }
}
