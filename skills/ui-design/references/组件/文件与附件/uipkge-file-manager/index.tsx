// https://uipkge.dev/blocks/file-manager | License: MIT (uday-a/uipkge-registry)
// 保留原作 FileManager 的面包屑路径栏、搜索框、Grid/List 视图切换、存储容量进度条与列表下拉菜单；
// 补齐同目录 progress/toggle-group 原语，将 --warning 映射为琥珀色，并接入本地状态使搜索、进出文件夹、上传与菜单操作可实际交互。

import { FileManager } from "./file-manager";

export default function Demo() {
  return <FileManager />;
}
