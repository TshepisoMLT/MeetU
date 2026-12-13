import { router } from 'expo-router';
import { View } from 'react-native';

import type { PostImage } from '@/features/feed/types';
import { spacing } from '@/theme';

import { ImageGrid } from './image-grid';
import { TextPostBody } from './text-post-body';

type ImagePostContentProps = {
  postId: string;
  caption?: string | null;
  images: PostImage[];
};

export function ImagePostContent({ postId, caption, images }: ImagePostContentProps) {
  const openGallery = (index: number) => {
    router.push({
      pathname: '/image-gallery',
      params: { postId, images: JSON.stringify(images), index: String(index) },
    });
  };

  return (
    <View style={{ gap: caption?.trim() ? spacing.two : 0 }}>
      {caption?.trim() ? <TextPostBody text={caption.trim()} /> : null}
      <ImageGrid images={images} onImagePress={openGallery} />
    </View>
  );
}
