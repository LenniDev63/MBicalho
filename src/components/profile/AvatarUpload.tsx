import { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
    DrawerClose,
    DrawerFooter
} from '@/components/ui/drawer';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

interface AvatarUploadProps {
    userId: string;
    currentAvatar?: string;
    onUploadSuccess: (newUrl: string) => void;
    children: React.ReactNode; // The trigger button (e.g. camera icon)
}

export function AvatarUpload({ userId, currentAvatar, onUploadSuccess, children }: AvatarUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const galleryInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        await uploadAvatar(file);
    };

    const uploadAvatar = async (file: File) => {
        try {
            setIsUploading(true);
            setIsOpen(false); // Close drawer immediately or keep open with loader? Better close.

            // 1. Upload to Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${userId}/${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file);

            if (uploadError) {
                throw uploadError;
            }

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath);

            // 3. Update Profile Table
            const { error: updateError } = await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', userId);

            if (updateError) {
                throw updateError;
            }

            toast.success('Foto de perfil atualizada!');
            onUploadSuccess(publicUrl);

        } catch (error) {
            console.error('Error uploading avatar:', error);
            toast.error('Erro ao atualizar foto');
        } finally {
            setIsUploading(false);
            // Reset inputs
            if (galleryInputRef.current) galleryInputRef.current.value = '';
            if (cameraInputRef.current) cameraInputRef.current.value = '';
        }
    };

    return (
        <>
            <Drawer open={isOpen} onOpenChange={setIsOpen}>
                <DrawerTrigger asChild>
                    {children}
                </DrawerTrigger>
                <DrawerContent>
                    <div className="mx-auto w-full max-w-sm">
                        <DrawerHeader>
                            <DrawerTitle>Alterar Foto de Perfil</DrawerTitle>
                        </DrawerHeader>
                        <div className="p-4 space-y-4">
                            {isUploading ? (
                                <div className="flex flex-col items-center justify-center py-8">
                                    <Loader2 className="w-8 h-8 animate-spin text-primary mb-2" />
                                    <p className="text-sm text-muted-foreground">Enviando foto...</p>
                                </div>
                            ) : (
                                <>
                                    <Button
                                        variant="outline"
                                        className="w-full h-14 justify-start gap-4 text-lg"
                                        onClick={() => cameraInputRef.current?.click()}
                                    >
                                        <Camera className="w-6 h-6" />
                                        Tirar Foto
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full h-14 justify-start gap-4 text-lg"
                                        onClick={() => galleryInputRef.current?.click()}
                                    >
                                        <ImageIcon className="w-6 h-6" />
                                        Escolher da Galeria
                                    </Button>
                                </>
                            )}
                        </div>
                        <DrawerFooter>
                            <DrawerClose asChild>
                                <Button variant="ghost">Cancelar</Button>
                            </DrawerClose>
                        </DrawerFooter>
                    </div>
                </DrawerContent>
            </Drawer>

            {/* Hidden Inputs */}
            <input
                type="file"
                ref={galleryInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
            />
            <input
                type="file"
                ref={cameraInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                capture="user" // Force camera on mobile
                className="hidden"
            />
        </>
    );
}
